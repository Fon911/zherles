package kz.zherles.backend.logic;

import java.time.OffsetDateTime;

/**
 * Запись из codes.json: хэш кода встречи и окно, когда код принимается.
 * Самих цифр кода в файлах нет — только хэш, поэтому из репозитория код не узнать.
 */
public record CodeRecord(String slotId, String hash, OffsetDateTime validFrom, OffsetDateTime validTo) {
}
