package kz.zherles.backend.logic;

import java.time.OffsetDateTime;

import org.springframework.stereotype.Service;

/**
 * F5 groupStatus (Issue #18): набралась ли группа из одной школы на разговор со взрослым.
 *
 * Правила (config.json): minGroup = 3, maxGroup = 6, decideBeforeHours = 24.
 * Функция чистая: «сейчас» передаём параметром, поэтому тесты не зависят от часов компьютера.
 */
@Service
public class GroupStatusCalculator {

    /**
     * @param signedUp          сколько учеников этой школы записалось на слот
     * @param teacherConfirmed  подтвердил ли учитель
     * @param slotStart         начало встречи
     * @param now               текущее время
     * @param minGroup          минимум человек
     * @param maxGroup          максимум человек
     * @param decideBeforeHours за сколько часов до встречи решаем, состоится ли она
     */
    public GroupStatus groupStatus(int signedUp, boolean teacherConfirmed, OffsetDateTime slotStart,
                                   OffsetDateTime now, int minGroup, int maxGroup, int decideBeforeHours) {
        int count = Math.max(0, signedUp); // отрицательное число — ошибка данных, считаем как 0
        OffsetDateTime decideBy = slotStart.minusHours(decideBeforeHours);
        int need = Math.max(0, minGroup - count);
        boolean full = count >= maxGroup;

        GroupStatus.State state;
        if (!now.isBefore(slotStart)) {
            state = GroupStatus.State.PAST;
        } else if (need > 0 && !now.isBefore(decideBy)) {
            state = GroupStatus.State.CANCELLED;
        } else if (need > 0) {
            state = GroupStatus.State.COLLECTING;
        } else if (teacherConfirmed) {
            state = GroupStatus.State.CONFIRMED;
        } else {
            state = GroupStatus.State.WAITING_TEACHER;
        }
        return new GroupStatus(state, need, full, decideBy);
    }
}
