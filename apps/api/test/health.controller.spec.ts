import { Test } from "@nestjs/testing";
import { HealthController } from "../src/health.controller";

describe("HealthController", () => {
  let controller: HealthController;

  beforeEach(async () => {
    const moduleRef = await Test.createTestingModule({
      controllers: [HealthController],
    }).compile();

    controller = moduleRef.get(HealthController);
  });

  it("harus mengembalikan status ok", () => {
    expect(controller.getHealth()).toEqual({ status: "ok" });
  });
});
