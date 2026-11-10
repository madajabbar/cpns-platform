import {
  Body,
  Controller,
  Get,
  Put,
  Req,
  UseGuards,
} from "@nestjs/common";
import { Request } from "express";
import { JwtAuthGuard, JwtPayload } from "../auth/jwt.guard";
import { ProgressResponse, ProgressService } from "./progress.service";

@Controller("me/progress")
@UseGuards(JwtAuthGuard)
export class ProgressController {
  constructor(private progress: ProgressService) {}

  @Get()
  get(@Req() req: Request & { user: JwtPayload }): Promise<ProgressResponse> {
    return this.progress.get(req.user.sub);
  }

  @Put()
  save(
    @Req() req: Request & { user: JwtPayload },
    @Body() body: unknown,
  ): Promise<ProgressResponse> {
    return this.progress.save(req.user.sub, body);
  }
}
