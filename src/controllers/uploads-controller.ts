import { Request, Response } from "express";
import z, { ZodError } from "zod";

import uploaConfig from "@/configs/upload";
import { DiskStorage } from "@/providers/disk-storage";
import { AppError } from "@/utils/AppError";

class UploadsController {
  async create(request: Request, response: Response) {
    const diskStorage = new DiskStorage();

    try {
      const fileSchema = z
        .object({
          filename: z.string().min(1, "Arquivo é obrigatório"),
          mimetype: z.string().refine(
            (type) => uploaConfig.ACCEPTED_IMAGE_TYPES.includes(type),
            `Formato de arquivo inválido. Formatos permitidos: 
              ${uploaConfig.ACCEPTED_IMAGE_TYPES}`
          ),
          size: z
            .number()
            .positive()
            .refine(
              (size) => size <= uploaConfig.MAX_FILE_SIZE,
              ` Arquivo excede o tamanho MÁXIMO DE ${uploaConfig.MAX_SIZE}`
            ),
        })
        .passthrough();

      const file = fileSchema.parse(request.file);
      const filename = await diskStorage.saveFile(file.filename);

      response.json({ filename });
    } catch (error) {
      if (error instanceof ZodError) {
        if (request.file) {
          await diskStorage.deleteFile(request.file.filename, "tmp");
        }

        throw new AppError(error.issues[0].message);
      }

      throw error;
    }
  }
}

export { UploadsController };
