import { Request, Response } from "express";
import { z } from "zod";

import uploaConfig from "@/configs/upload";

class UploadsController {
  async create(request: Request, response: Response) {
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

      const { file } = fileSchema.parse(request.file);

      response.json({ message: "Ok" });
    } catch (error) {
      throw error;
    }
  }
}

export { UploadsController };
