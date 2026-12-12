package kz.zherles.backend.logic;

import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.assertTrue;

import java.util.Arrays;
import java.util.List;
import java.util.Set;

import org.junit.jupiter.api.Test;

class PathPickerTest {

    private final PathPicker picker = new PathPicker();

    // Тестовые профессии — копия меток из src/data/paths.json, чтобы тест не зависел от файла.
    private static final List<PathInfo> PATHS = List.of(
            new PathInfo("electrician", 1, List.of("fix", "build"), List.of("tech", "outdoor"), List.of("after9", "after11")),
            new PathInfo("nurse", 2, List.of("heal"), List.of("people"), List.of("after9", "after11")),
            new PathInfo("programmer", 3, List.of("code"), List.of("computer"), List.of("after9", "after11")),
            new PathInfo("teacher", 4, List.of("teach"), List.of("people"), List.of("after11")),
            new PathInfo("welder", 5, List.of("fix"), List.of("tech", "outdoor"), List.of("after9")),
            new PathInfo("designer", 6, List.of("draw", "build"), List.of("computer"), List.of("after9", "after11")));

    private static List<String> ids(List<PickedPath> picked) {
        return picked.stream().map(PickedPath::id).toList();
    }

    @Test
    void codeAndComputer_programmerFirst() {
        var result = picker.pickPaths(new Answers(List.of("code"), "computer", "after11"), PATHS, Set.of());
        assertEquals("programmer", result.getFirst().id());
        assertEquals(List.of("like:code", "where:computer", "when:after11"), result.get(0).why());
    }

    @Test
    void alwaysThreeCards() {
        assertEquals(3, picker.pickPaths(new Answers(List.of("heal"), "people", "any"), PATHS, Set.of()).size());
    }

    @Test
    void nothingChosen_defaultOrder() {
        var result = picker.pickPaths(Answers.empty(), PATHS, Set.of());
        assertEquals(List.of("electrician", "nurse", "programmer"), ids(result));
        assertTrue(result.stream().allMatch(p -> p.why().equals(List.of("default"))));
    }

    @Test
    void nullAnswers_doNotCrash() {
        assertEquals(3, picker.pickPaths(null, PATHS, null).size());
    }

    @Test
    void tie_smallerOrderWins() {
        // electrician и welder набирают одинаково — выше electrician (order 1)
        var result = picker.pickPaths(new Answers(List.of("fix"), "tech", null), PATHS, Set.of());
        assertEquals(List.of("electrician", "welder"), ids(result).subList(0, 2));
    }

    @Test
    void after9_givesNoPointToTeacher() {
        // teacher учится только после 11, поэтому "after9" не даёт ему балл
        var result = picker.pickPaths(new Answers(List.of("teach"), null, "after9"), PATHS, Set.of());
        assertEquals("teacher", result.get(0).id());
        assertEquals(List.of("like:teach"), result.getFirst().why());
    }

    @Test
    void adultLiftsPathUp() {
        // без взрослого electrician выше welder; со взрослым у welder — welder выше
        var result = picker.pickPaths(new Answers(List.of("fix"), "tech", null), PATHS, Set.of("welder"));
        assertEquals("welder", result.get(0).id());
        assertTrue(result.getFirst().why().contains("adult"));
    }

    @Test
    void moreThanTwoLikes_onlyFirstTwoCount() {
        var result = picker.pickPaths(new Answers(List.of("heal", "teach", "code", "draw"), null, null), PATHS, Set.of());
        assertEquals(List.of("nurse", "teacher"), ids(result).subList(0, 2));
        assertTrue(result.stream().noneMatch(p -> p.why().contains("like:code")));
    }

    @Test
    void unknownAndDuplicateLikes_ignored() {
        assertEquals(List.of("code", "draw"), PathPicker.cleanLikes(Arrays.asList("hack", null, "code", "code", "draw")));
    }

    @Test
    void anyLevel_givesNoPoints() {
        var result = picker.pickPaths(new Answers(List.of(), null, "any"), PATHS, Set.of());
        assertTrue(result.stream().allMatch(p -> p.why().equals(List.of("default"))));
    }

    @Test
    void noPaths_emptyList() {
        assertEquals(List.of(), picker.pickPaths(Answers.empty(), List.of(), Set.of()));
    }

    //Собственная реализация одного из тестов
    @Test
    void prioritizeAccuracy(){
        var result = picker.pickPaths(new Answers(List.of("heal"), "people",null), PATHS, Set.of());
        assertEquals("nurse", result.getFirst().id());
        assertEquals(List.of("like:heal", "where:people"), result.getFirst().why());
    }
}
