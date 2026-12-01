package com.nex.nex.common;

import org.springframework.http.HttpStatus;

public class ConectaException extends RuntimeException {

    private final HttpStatus status;

    public ConectaException(String message, HttpStatus status) {
        super(message);
        this.status = status;
    }

    public static ConectaException notFound(String message) {
        return new ConectaException(message, HttpStatus.NOT_FOUND);
    }

    public static ConectaException badRequest(String message) {
        return new ConectaException(message, HttpStatus.BAD_REQUEST);
    }

    public static ConectaException forbidden(String message) {
        return new ConectaException(message, HttpStatus.FORBIDDEN);
    }

    public static ConectaException conflict(String message) {
        return new ConectaException(message, HttpStatus.CONFLICT);
    }

    public HttpStatus getStatus() {
        return status;
    }
}
