import {
  Body,
  Controller,
  Delete,
  Get,
  HttpCode,
  Param,
  Patch,
  Post,
  Req,
  UseGuards,
} from "@nestjs/common";
import { Request } from "express";
import { JwtAuthGuard, JwtPayload } from "../auth/jwt.guard";
import { TrackerEntryView, TrackerService } from "./tracker.service";

@Controller("me/tracker")
@UseGuards(JwtAuthGuard)
export class TrackerController {
  constructor(private tracker: TrackerService) {}

  @Get()
  list(@Req() req: Request & { user: JwtPayload }): Promise<TrackerEntryView[]> {
    return this.tracker.list(req.user.sub);
  }

  @Post()
  create(
    @Req() req: Request & { user: JwtPayload },
    @Body() body: { id?: string; formasi_id?: string; status?: string; snapshot?: unknown },
  ): Promise<TrackerEntryView> {
    return this.tracker.create(req.user.sub, body);
  }

  @Patch(":id")
  update(
    @Req() req: Request & { user: JwtPayload },
    @Param("id") id: string,
    @Body() body: { status?: string },
  ): Promise<TrackerEntryView> {
    return this.tracker.updateStatus(req.user.sub, id, body.status ?? "");
  }

  @Delete(":id")
  @HttpCode(204)
  remove(
    @Req() req: Request & { user: JwtPayload },
    @Param("id") id: string,
  ): Promise<void> {
    return this.tracker.remove(req.user.sub, id);
  }
}
