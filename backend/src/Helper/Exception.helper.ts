import { ArgumentsHost, Catch, ExceptionFilter, HttpException } from '@nestjs/common';
import { Response } from 'express';
import { error_log } from '@Database/Table/Admin/error_log';
import { ResponseEnum } from './Enum/ResponseEnum';
import { EmptyUuid } from './Common.helper';

@Catch()
export class ExceptionHelper implements ExceptionFilter {
  async catch(exception: any, host: ArgumentsHost) {
    const ctx = host.switchToHttp();
    const response = ctx.getResponse<Response>();
    let MessageText: string = "";
    if (exception.code == "ER_DUP_ENTRY") {
      MessageText = "Duplicate record";
    }
    else if (exception.message?.includes("ER_DUP_ENTRY")) {
      MessageText = "Duplicate record";
    }
    else if (exception.code == "ER_ROW_IS_REFERENCED") {
      MessageText = "Cannot delete or update used record";
    }
    else if (exception.message?.includes("ER_ROW_IS_REFERENCED")) {
      MessageText = "Cannot delete or update used record";
    }
    else if (exception.code == "ER_NO_REFERENCED_ROW_2") {
      var matches = exception.message.match("FOREIGN KEY (.*?) REFERENCES");
      MessageText = `${matches[1].replace("(`", '').replace("`)", '')} is invalid`;
    }
    else if (exception.message?.includes("ER_NO_REFERENCED_ROW_2")) {
      var matches = exception.message.match("FOREIGN KEY (.*?) REFERENCES");
      MessageText = `${matches[1].replace("(`", '').replace("`)", '')} is invalid`;
    }

    else {
      if (Array.isArray(exception.response?.message)) {
        MessageText = exception.response.message.join('\n');
      }
      else if (exception.response?.message) {
        MessageText = exception.response.message;
      }
      else if (exception.message) {
        MessageText = exception.message;
      }
      else {
        MessageText = exception.response;
      }
    }
    const status = exception instanceof HttpException
      ? exception.getStatus()
      : 500;

    if (status !== 429) {
      await error_log.insert({
        url: response.req.url,
        ipaddress: response.req.ip,
        message: String(MessageText || 'Unhandled error'),
        created_by_id: response.req?.user?.["user_id"] ?? EmptyUuid,
        created_by_name: response.req?.user?.["email"] ?? "No User",
        created_on: new Date()
      });
    }

    const clientMessage =
      status >= 500 && process.env.NODE_ENV === 'production'
        ? 'Internal server error'
        : MessageText;
    response.status(status).json({ Type: ResponseEnum.Error, Message: clientMessage });
  }
}
