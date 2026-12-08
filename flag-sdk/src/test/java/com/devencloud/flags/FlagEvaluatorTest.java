package com.devencloud.flags;

import static org.junit.jupiter.api.Assertions.*;

import java.util.Set;
import org.junit.jupiter.api.Test;

class FlagEvaluatorTest {

    private final FlagEvaluator evaluator = new FlagEvaluator();

    private FeatureFlag flag(boolean enabled, int percent) {
        return new FeatureFlag("new_feature", enabled, percent,
                Set.of("EMPLOYEE"), Set.of("101"));
    }

    @Test
    void killSwitchBeatsEverything() {
        assertFalse(evaluator.evaluate(flag(false, 100), "101", "EMPLOYEE").enabled());
    }

    @Test
    void allowlistWorksAtZeroPercent() {
        assertTrue(evaluator.evaluate(flag(true, 0), "101", "CUSTOMER").enabled());
        assertTrue(evaluator.evaluate(flag(true, 0), "7", "EMPLOYEE").enabled());
        assertFalse(evaluator.evaluate(flag(true, 0), "7", "CUSTOMER").enabled());
    }

    @Test
    void increasingRolloutNeverRemovesUsers() {
        for (int i = 0; i < 10_000; i++) {
            String id = "user-" + i;
            if (evaluator.evaluate(flag(true, 20), id, "CUSTOMER").enabled()) {
                assertTrue(evaluator.evaluate(flag(true, 50), id, "CUSTOMER").enabled());
            }
        }
    }

    @Test
    void twentyPercentIsRoughlyTwentyPercent() {
        int on = 0;
        for (int i = 0; i < 100_000; i++) {
            if (evaluator.evaluate(flag(true, 20), "user-" + i, "CUSTOMER").enabled()) {
                on++;
            }
        }
        assertTrue(on > 19_500 && on < 20_500, "got " + on);
    }
}