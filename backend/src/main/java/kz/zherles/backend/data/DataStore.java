package kz.zherles.backend.data;

import java.nio.file.Files;
import java.nio.file.Path;
import java.util.List;
import java.util.Map;
import java.util.Optional;
import java.util.Set;
import java.util.stream.Collectors;

import org.springframework.beans.factory.annotation.Value;
import org.springframework.stereotype.Component;

import com.fasterxml.jackson.annotation.JsonIgnoreProperties;

import kz.zherles.backend.logic.CityCosts;
import kz.zherles.backend.logic.CodeRecord;
import kz.zherles.backend.logic.PathInfo;
import tools.jackson.core.type.TypeReference;
import tools.jackson.databind.json.JsonMapper;

/**
 * Читает те же файлы src/data/*.json, что и фронт: один источник данных на весь проект.
 * Папка задаётся в application.properties (zherles.data-dir), по умолчанию ../src/data —
 * бэкенд запускается из папки backend/.
 */
@Component
public class DataStore {

    private final List<PathJson> paths;
    private final Map<String, CityCosts> cities;
    private final List<AdultJson> adults;
    private final List<CodeRecord> codes;
    private final ConfigJson config;

    public DataStore(JsonMapper mapper, @Value("${zherles.data-dir:../src/data}") String dataDir) {
        Path dir = Path.of(dataDir);
        this.paths = read(mapper, dir.resolve("paths.json"), new TypeReference<List<PathJson>>() { });
        this.cities = read(mapper, dir.resolve("cities.json"), new TypeReference<Map<String, CityCosts>>() { });
        this.adults = read(mapper, dir.resolve("adults.json"), new TypeReference<List<AdultJson>>() { });
        this.codes = read(mapper, dir.resolve("codes.json"), new TypeReference<List<CodeJson>>() { })
                .stream().map(CodeJson::toRecord).toList();
        this.config = read(mapper, dir.resolve("config.json"), new TypeReference<ConfigJson>() { });
    }

    private static <T> T read(JsonMapper mapper, Path file, TypeReference<T> type) {
        if (!Files.exists(file)) {
            // Понятная ошибка при запуске лучше, чем NullPointerException потом
            throw new IllegalStateException("Нет файла данных: " + file.toAbsolutePath()
                    + ". Запускай бэкенд из папки backend/ или поправь zherles.data-dir");
        }
        return mapper.readValue(file.toFile(), type);
    }

    public List<PathInfo> pathInfos() {
        return paths.stream().map(PathJson::toPathInfo).toList();
    }

    public Optional<PathJson> path(String id) {
        return paths.stream().filter(p -> p.id().equals(id)).findFirst();
    }

    public Map<String, CityCosts> cities() {
        return cities;
    }

    /** id профессий, где есть активный взрослый хотя бы с одним слотом — для подбора (+1 балл). */
    public Set<String> pathsWithAdults() {
        return adults.stream()
                .filter(a -> a.active() && a.slots() != null && !a.slots().isEmpty())
                .map(AdultJson::pathId)
                .collect(Collectors.toSet());
    }

    public Optional<AdultJson.Slot> slot(String slotId) {
        return adults.stream()
                .filter(a -> a.slots() != null)
                .flatMap(a -> a.slots().stream())
                .filter(s -> s.id().equals(slotId))
                .findFirst();
    }

    public List<CodeRecord> codes() {
        return codes;
    }

    public ConfigJson config() {
        return config;
    }

    /** Запись codes.json как она лежит в файле (там есть лишнее поле demo). */
    @JsonIgnoreProperties(ignoreUnknown = true)
    record CodeJson(String slotId, String hash, java.time.OffsetDateTime validFrom, java.time.OffsetDateTime validTo) {
        CodeRecord toRecord() {
            return new CodeRecord(slotId, hash, validFrom, validTo);
        }
    }
}
