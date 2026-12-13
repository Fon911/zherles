package kz.zherles.backend.logic;

import static org.junit.jupiter.api.Assertions.assertEquals;

import java.time.OffsetDateTime;
import java.util.List;

import org.junit.jupiter.api.Test;

import kz.zherles.backend.logic.MeetingCodeVerifier.Result;

class MeetingCodeVerifierTest {

    private final MeetingCodeVerifier verifier = new MeetingCodeVerifier();

    // Свой тестовый слот и код — не демо и не настоящий.
    private static final String SLOT = "test-slot";
    private static final OffsetDateTime START = OffsetDateTime.parse("2026-12-17T14:30:00+05:00");
    private static final List<CodeRecord> CODES = List.of(MeetingCodeVerifier.makeRecord(SLOT, "424242", START, 3));

    private static final OffsetDateTime DURING = START.plusMinutes(15);

    @Test
    void rightCode_ok() {
        assertEquals(Result.OK, verifier.verifyMeetingCode("424242", SLOT, CODES, DURING));
    }

    @Test
    void spacesAndDashes_ok() {
        assertEquals(Result.OK, verifier.verifyMeetingCode(" 424-242 ", SLOT, CODES, DURING));
    }

    @Test
    void wrongDigits_wrong() {
        assertEquals(Result.WRONG, verifier.verifyMeetingCode("424243", SLOT, CODES, DURING));
    }

    @Test
    void notSixDigits_wrong() {
        assertEquals(Result.WRONG, verifier.verifyMeetingCode("4242", SLOT, CODES, DURING));
        assertEquals(Result.WRONG, verifier.verifyMeetingCode("abcdef", SLOT, CODES, DURING));
        assertEquals(Result.WRONG, verifier.verifyMeetingCode(null, SLOT, CODES, DURING));
    }

    @Test
    void beforeMeeting_tooEarly() {
        assertEquals(Result.TOO_EARLY, verifier.verifyMeetingCode("424242", SLOT, CODES, START.minusMinutes(1)));
    }

    @Test
    void fourDaysLater_expired() {
        assertEquals(Result.EXPIRED, verifier.verifyMeetingCode("424242", SLOT, CODES, START.plusDays(4)));
    }

    @Test
    void lastMomentOfWindow_stillOk() {
        assertEquals(Result.OK, verifier.verifyMeetingCode("424242", SLOT, CODES, START.plusDays(3)));
    }

    @Test
    void unknownSlot_noSlot() {
        assertEquals(Result.NO_SLOT, verifier.verifyMeetingCode("424242", "other-slot", CODES, DURING));
    }

    @Test
    void sameCodeOtherSlot_differentHash() {
        // Хэш зависит от слота: один и тот же код на разных встречах даёт разные хэши
        String a = MeetingCodeVerifier.hashMeetingCode("slot-a", "424242");
        String b = MeetingCodeVerifier.hashMeetingCode("slot-b", "424242");
        assertEquals(false, a.equals(b));
        assertEquals(64, a.length()); // SHA-256 в hex — всегда 64 символа
    }

    // TODO Ислам: тест «код правильный, но от другого слота» — makeRecord для "slot-b" с кодом 111111,
    // а ученик со слота SLOT вводит 111111 → WRONG.
}
