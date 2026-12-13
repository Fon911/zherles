package kz.zherles.backend.data;

import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.assertFalse;
import static org.junit.jupiter.api.Assertions.assertThrows;
import static org.junit.jupiter.api.Assertions.assertTrue;

import org.junit.jupiter.api.Test;

import tools.jackson.databind.json.JsonMapper;

/** Читаем настоящие src/data/*.json — тест упадёт, если кто-то поменяет формат файла. */
class DataStoreTest {

    private final DataStore store = new DataStore(JsonMapper.builder().build(), "../src/data");

    @Test
    void sixPaths() {
        assertEquals(6, store.pathInfos().size());
    }

    @Test
    void threeCities_withRentAndFare() {
        assertEquals(100_000, store.cities().get("krg").rent1room());
        assertEquals(120, store.cities().get("krg").fareCashless());
        assertTrue(store.cities().keySet().containsAll(java.util.List.of("krg", "ast", "ala")));
    }

    @Test
    void salaryOfElectrician_ala_isNoData() {
        var salary = store.path("electrician").orElseThrow().salary();
        assertEquals(200_000, salary.get("krg").min());
        assertEquals(null, salary.get("ala"));
    }

    @Test
    void adultWithSlots_givesBonus_adultWithoutSlots_doesNot() {
        assertTrue(store.pathsWithAdults().contains("electrician")); // a1: active, 2 слота
        assertFalse(store.pathsWithAdults().contains("nurse"));      // a2: слотов нет
    }

    @Test
    void demoSlotAndCode_found() {
        assertTrue(store.slot("demo-a1-s1").isPresent());
        assertEquals("demo-a1-s1", store.codes().get(0).slotId());
    }

    @Test
    void configValues() {
        assertEquals(3, store.config().minGroup());
        assertEquals(44, store.config().tripsPerMonth());
    }

    @Test
    void wrongFolder_clearError() {
        assertThrows(IllegalStateException.class, () -> new DataStore(JsonMapper.builder().build(), "nope"));
    }
}
