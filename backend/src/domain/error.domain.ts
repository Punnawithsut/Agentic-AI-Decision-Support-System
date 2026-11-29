export abstract class HttpError<Status extends number> extends globalThis.Error {
    constructor(message: string, readonly statusCode: Status) {
        super(message);
        this.name = new.target.name;
    }
}

export class BadRequest extends HttpError<400> {
    constructor(message = "Bad request") {
        super(message, 400);
    }
}

export class Unauthorized extends HttpError<401> {
    constructor(message = "Unauthorized") {
        super(message, 401);
    }
}

export class Forbidden extends HttpError<403> {
    constructor(message = "Forbidden") {
        super(message, 403);
    }
}

export class NotFound extends HttpError<404> {
    constructor(message = "Not found") {
        super(message, 404);
    }
}

export class Conflict extends HttpError<409> {
    constructor(message = "Conflict") {
        super(message, 409);
    }
}

export class UnprocessableEntity extends HttpError<422> {
    constructor(message = "Unprocessable entity") {
        super(message, 422);
    }
}

export class InternalServerError extends HttpError<500> {
    constructor(message = "Internal server error") {
        super(message, 500);
    }
}

export const Error = {
    BadRequest,
    Unauthorized,
    Forbidden,
    NotFound,
    Conflict,
    UnprocessableEntity,
    InternalServerError,
};
