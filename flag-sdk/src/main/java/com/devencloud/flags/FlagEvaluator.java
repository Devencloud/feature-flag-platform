package com.devencloud.flags;

import java.nio.charset.StandardCharsets;

import com.google.common.hash.Hashing;

public class FlagEvaluator {

    public EvaluationResult evaluate(FeatureFlag flag, String userId, String role) {
        if (flag == null) {
            return new EvaluationResult(false, "UNKNOWN_FLAG", null);
        }
        if (!flag.enabled()) {
            return new EvaluationResult(false, "FLAG_DISABLED", null);
        }
        if (userId != null && flag.allowedUserIds().contains(userId)) {
            return new EvaluationResult(true, "ALLOWLIST_USER", null);
        }
        if (role != null && flag.allowedRoles().contains(role)) {
            return new EvaluationResult(true, "ALLOWLIST_ROLE", null);
        }
        return rollout(flag, userId);
    }

    private EvaluationResult rollout(FeatureFlag flag, String userId) {
       
        if (userId == null) {
            return new EvaluationResult(false, "NO_USER_CONTEXT", null);
        }
        
        
        String input = flag.flagKey() + ":" + userId;
        int hash = Hashing.murmur3_32_fixed()
                .hashString(input, StandardCharsets.UTF_8)
                .asInt();
        int bucket = Math.floorMod(hash, 100);
         if(bucket<flag.rolloutPercent()){
            return new EvaluationResult(true,"PERCENTAGE_ROLLOUT",bucket);
         }
         return new EvaluationResult(false,"NOT_IN_ROLLOUT",bucket);

    }

}
