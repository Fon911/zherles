package kz.zherles.backend.logic;

import java.nio.charset.StandardCharsets;
import java.security.MessageDigest;
import java.security.NoSuchAlgorithmException;
import java.time.OffsetDateTime;
import java.util.HexFormat;
import java.util.List;

import org.springframework.stereotype.Service;

/**
 * F6 verifyMeetingCode (Issue #19): в конце разговора взрослый называет код,
 * ученик вводит его — и разговор засчитан.
 *
 * Хэш = SHA-256 от строки "slotId:код" в hex. Формат совпадает с демо-записью в codes.json.
 */
@Service
public class MeetingCodeVerifier {

    public enum Result {
        /** Код верный, время подходит — разговор засчитан. */
        OK,
        /** Не 6 цифр или цифры не те. */
        WRONG,
        /** Встреча ещё не началась. */
        TOO_EARLY,
        /** Срок ввода кода прошёл. */
        EXPIRED,
        /** Для этого слота кода нет. */
        NO_SLOT
    }

    static final int CODE_LENGTH = 6;

    /** Хэш кода (в issue — hashCode; в Java это имя занято методом Object.hashCode(), поэтому hashMeetingCode). Нужен и тут, и при создании записи (makeRecord). */
    public static String hashMeetingCode(String slotId, String code) {
        try {
            MessageDigest sha = MessageDigest.getInstance("SHA-256");
            byte[] bytes = sha.digest((slotId + ":" + code).getBytes(StandardCharsets.UTF_8));
            return HexFormat.of().formatHex(bytes);
        } catch (NoSuchAlgorithmException e) {
            throw new IllegalStateException("SHA-256 есть в любой Java", e);
        }
    }

    /**
     * @param code   что ввёл ученик; пробелы и дефисы убираем («135 790» = «135790»)
     * @param slotId слот, на который он записан
     * @param codes  записи из codes.json
     * @param now    текущее время
     */
    public Result verifyMeetingCode(String code, String slotId, List<CodeRecord> codes, OffsetDateTime now) {
        CodeRecord record = codes.stream()
                .filter(c -> c.slotId().equals(slotId))
                .findFirst()
                .orElse(null);
        if (record == null) {
            return Result.NO_SLOT;
        }
        String clean = (code == null) ? "" : code.replaceAll("[\\s-]", "");
        if (!clean.matches("\\d{" + CODE_LENGTH + "}")) {
            return Result.WRONG;
        }
        if (now.isBefore(record.validFrom())) {
            return Result.TOO_EARLY;
        }
        if (now.isAfter(record.validTo())) {
            return Result.EXPIRED;
        }
        // Сравниваем хэши, а не цифры: самих цифр у нас нет.
        // MessageDigest.isEqual сравнивает за одинаковое время — так нельзя подобрать код по скорости ответа.
        boolean same = MessageDigest.isEqual(
                hashMeetingCode(slotId, clean).getBytes(StandardCharsets.UTF_8),
                record.hash().getBytes(StandardCharsets.UTF_8));
        return same ? Result.OK : Result.WRONG;
    }

    /** Замена make-codes.js: запись для codes.json. Окно — от начала слота плюс codeValidDays дней. */
    public static CodeRecord makeRecord(String slotId, String code, OffsetDateTime slotStart, int codeValidDays) {
        return new CodeRecord(slotId, hashMeetingCode(slotId, code), slotStart, slotStart.plusDays(codeValidDays));
    }
}
