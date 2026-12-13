package kz.zherles.backend.logic;

/**
 * Вилка зарплаты новичка в одном городе, в тенге в месяц (поле salary.krg и т.п. из paths.json).
 */
public record Salary(long min, long max) {
}
