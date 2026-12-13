package kz.zherles.backend.logic;

import java.time.OffsetDateTime;

/**
 * Состояние группы на один слот в одной школе.
 *
 * @param state    см. {@link State}
 * @param need     сколько ещё человек нужно до минимума (0, если хватает)
 * @param full     true — мест больше нет (набрано maxGroup)
 * @param decideBy до какого момента должен набраться минимум
 */
public record GroupStatus(State state, int need, boolean full, OffsetDateTime decideBy) {

    public enum State {
        /** Набираем: меньше minGroup, время ещё есть. */
        COLLECTING,
        /** Набралось minGroup — ждём, пока учитель подтвердит. */
        WAITING_TEACHER,
        /** Учитель подтвердил — встреча будет. */
        CONFIRMED,
        /** К сроку decideBy не набралось — встреча отменена. */
        CANCELLED,
        /** Встреча уже началась или прошла. */
        PAST
    }
}
