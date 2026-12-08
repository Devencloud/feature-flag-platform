package com.devencloud.flags;

public class ConfigFetchException extends RuntimeException {

    public ConfigFetchException(String message) {
        super(message);
    }

    public ConfigFetchException(String message, Throwable cause) {
        super(message, cause);
    }
}