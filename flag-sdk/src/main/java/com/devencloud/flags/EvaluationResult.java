package com.devencloud.flags;

public record EvaluationResult(boolean enabled, String reason, Integer bucket) {
}