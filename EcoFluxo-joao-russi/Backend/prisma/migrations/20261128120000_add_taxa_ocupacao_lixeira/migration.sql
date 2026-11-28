ALTER TABLE `lixeiras`
    ADD COLUMN `taxa_ocupacao` DOUBLE NOT NULL DEFAULT 0;

UPDATE `lixeiras`
SET `taxa_ocupacao` = (`nivel_cheio` / `volume_max`) * 100
WHERE `volume_max` > 0;
