package kz.zherles.backend.logic;

import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.assertNull;

import java.util.HashMap;
import java.util.List;
import java.util.Map;

import org.junit.jupiter.api.Test;

class MoneyCalculatorTest {

    private final MoneyCalculator calc = new MoneyCalculator();

    // Цифры из src/data/cities.json (тестовые)
    private static final Map<String, CityCosts> CITIES = Map.of(
            "krg", new CityCosts(100_000, 120),
            "ast", new CityCosts(240_000, 150),
            "ala", new CityCosts(227_500, 200));

    private static MoneyRow row(MoneyComparison result, String city) {
        return result.rows().stream().filter(r -> r.city().equals(city)).findFirst().orElseThrow();
    }

    @Test
    void electricianKaraganda_exampleFromTask() {
        // Пример из задания: 200 000–260 000 − 100 000 − 120 × 44 = 94 720 … 154 720
        var result = calc.compareMoney(Map.of("krg", new Salary(200_000, 260_000)), CITIES, 44, false);
        var krg = row(result, "krg");
        assertEquals(5_280, krg.fare());
        assertEquals(new MoneyRow.Range(94_720, 154_720), krg.left());
    }

    @Test
    void rowsAlwaysInOrder_krgAstAla() {
        var result = calc.compareMoney(Map.of(), CITIES, 44, false);
        assertEquals(List.of("krg", "ast", "ala"), result.rows().stream().map(MoneyRow::city).toList());
    }

    @Test
    void noSalary_isNullNotZero() {
        var result = calc.compareMoney(Map.of("krg", new Salary(200_000, 260_000)), CITIES, 44, false);
        assertNull(row(result, "ala").salary());
        assertNull(row(result, "ala").left());
    }

    @Test
    void brokenSalary_minGreaterThanMax_isNoData() {
        var result = calc.compareMoney(Map.of("krg", new Salary(300_000, 200_000)), CITIES, 44, false);
        assertNull(row(result, "krg").left());
    }

    @Test
    void notEnoughMoney_leftIsNegative() {
        // В Астане аренда 240 000 больше зарплаты 200 000 — «не хватает», а не 0
        var result = calc.compareMoney(Map.of("ast", new Salary(200_000, 200_000)), CITIES, 44, false);
        assertEquals(new MoneyRow.Range(-46_600, -46_600), row(result, "ast").left());
    }

    @Test
    void best_isCityWithBiggerMiddle() {
        var salaries = Map.of(
                "krg", new Salary(200_000, 260_000),  // середина остатка 124 720
                "ast", new Salary(300_000, 400_000)); // середина остатка 103 400
        assertEquals("krg", calc.compareMoney(salaries, CITIES, 44, false).best());
    }

    @Test
    void best_nullWhenOnlyOneCityHasData() {
        var result = calc.compareMoney(Map.of("krg", new Salary(200_000, 260_000)), CITIES, 44, false);
        assertNull(result.best());
    }

    @Test
    void nullSalaryInsideMap_doesNotCrash() {
        Map<String, Salary> salaries = new HashMap<>();
        salaries.put("ala", null); // в paths.json так и лежит: "ala": null
        assertNull(row(calc.compareMoney(salaries, CITIES, 44, false), "ala").left());
    }

    // TODO Ислам: тест «живёт вдвоём» — shared = true, аренда в Караганде должна стать 50 000,
    // а остаток электромонтёра — от 144 720 до 204 720.
    @Test
    void liveTogether(){
        var result = calc.compareMoney(Map.of("krg", new Salary(200_000, 260_000)), CITIES, 44, true);
        var krg = row(result, "krg");
        assertEquals(50_000, krg.rent());
        assertEquals(new MoneyRow.Range(144_720, 204_720), krg.left());
    }
}
