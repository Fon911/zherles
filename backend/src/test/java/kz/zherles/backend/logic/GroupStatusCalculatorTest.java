package kz.zherles.backend.logic;

import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.assertFalse;
import static org.junit.jupiter.api.Assertions.assertTrue;

import java.time.OffsetDateTime;

import org.junit.jupiter.api.Test;

class GroupStatusCalculatorTest {

    private final GroupStatusCalculator calc = new GroupStatusCalculator();

    // Слот из adults.json: 17 декабря 14:30 по Караганде. «Сейчас» — demoNow из config.json.
    private static final OffsetDateTime START = OffsetDateTime.parse("2026-12-17T14:30:00+05:00");
    private static final OffsetDateTime NOW = OffsetDateTime.parse("2026-12-15T10:00:00+05:00");

    private GroupStatus status(int signedUp, boolean confirmed, OffsetDateTime now) {
        return calc.groupStatus(signedUp, confirmed, START, now, 3, 6, 24);
    }

    @Test
    void twoOfThree_collecting_needOneMore() {
        var s = status(2, false, NOW);
        assertEquals(GroupStatus.State.COLLECTING, s.state());
        assertEquals(1, s.need());
    }

    @Test
    void threeFromOneSchool_waitingTeacher() {
        assertEquals(GroupStatus.State.WAITING_TEACHER, status(3, false, NOW).state());
    }

    @Test
    void teacherConfirmed_confirmed() {
        assertEquals(GroupStatus.State.CONFIRMED, status(3, true, NOW).state());
    }

    @Test
    void teacherConfirmedButOnlyTwo_stillCollecting() {
        // учитель не может подтвердить группу из двух
        assertEquals(GroupStatus.State.COLLECTING, status(2, true, NOW).state());
    }

    @Test
    void notEnoughBeforeDeadline_cancelled() {
        var oneHourAfterDeadline = START.minusHours(23);
        assertEquals(GroupStatus.State.CANCELLED, status(2, false, oneHourAfterDeadline).state());
    }

    @Test
    void exactlyAtDeadline_cancelled() {
        assertEquals(GroupStatus.State.CANCELLED, status(2, false, START.minusHours(24)).state());
    }

    @Test
    void enoughAfterDeadline_notCancelled() {
        assertEquals(GroupStatus.State.WAITING_TEACHER, status(3, false, START.minusHours(1)).state());
    }

    @Test
    void afterStart_past() {
        assertEquals(GroupStatus.State.PAST, status(5, true, START).state());
    }

    @Test
    void sixIsFull_fiveIsNot() {
        assertTrue(status(6, true, NOW).full());
        assertFalse(status(5, true, NOW).full());
    }

    @Test
    void decideBy_is24HoursBeforeStart() {
        assertEquals(OffsetDateTime.parse("2026-12-16T14:30:00+05:00"), status(0, false, NOW).decideBy());
    }

    // TODO Ислам: тест «никто не записался» — 0 человек, need должен быть 3, состояние COLLECTING.
}
