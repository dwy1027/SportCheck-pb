-- phpMyAdmin SQL Dump
-- version 5.2.1
-- https://www.phpmyadmin.net/
--
-- Host: 127.0.0.1
-- Generation Time: May 25, 2026 at 06:01 PM
-- Server version: 10.4.32-MariaDB
-- PHP Version: 8.2.12

SET SQL_MODE = "NO_AUTO_VALUE_ON_ZERO";
START TRANSACTION;
SET time_zone = "+00:00";


/*!40101 SET @OLD_CHARACTER_SET_CLIENT=@@CHARACTER_SET_CLIENT */;
/*!40101 SET @OLD_CHARACTER_SET_RESULTS=@@CHARACTER_SET_RESULTS */;
/*!40101 SET @OLD_COLLATION_CONNECTION=@@COLLATION_CONNECTION */;
/*!40101 SET NAMES utf8mb4 */;

--
-- Database: `sportcheck_db`
--

-- --------------------------------------------------------

--
-- Table structure for table `alert`
--

CREATE TABLE `alert` (
  `alert_id` int(11) NOT NULL,
  `user_id` int(11) NOT NULL,
  `type` varchar(50) NOT NULL,
  `message` text NOT NULL,
  `created_at` timestamp NOT NULL DEFAULT current_timestamp(),
  `resolved` tinyint(1) DEFAULT 0,
  `resolved_coach` tinyint(1) DEFAULT 0
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

--
-- Dumping data for table `alert`
--

INSERT INTO `alert` (`alert_id`, `user_id`, `type`, `message`, `created_at`, `resolved`, `resolved_coach`) VALUES
(10, 2, 'muscle_soreness', 'El jugador ha reportado dolor muscular elevado (10).', '2026-05-25 16:00:21', 1, 1);

-- --------------------------------------------------------

--
-- Table structure for table `bodyzone`
--

CREATE TABLE `bodyzone` (
  `body_zone_id` int(11) NOT NULL,
  `name` varchar(50) NOT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

--
-- Dumping data for table `bodyzone`
--

INSERT INTO `bodyzone` (`body_zone_id`, `name`) VALUES
(1, 'Gemelos'),
(2, 'Bíceps femoral'),
(3, 'Cuádriceps'),
(4, 'Abdominal'),
(5, 'Pecho'),
(6, 'Bíceps'),
(7, 'Tríceps'),
(8, 'Dorsal'),
(9, 'Trapecio'),
(10, 'Lumbar');

-- --------------------------------------------------------

--
-- Table structure for table `painreport`
--

CREATE TABLE `painreport` (
  `pain_report_id` int(11) NOT NULL,
  `user_id` int(11) NOT NULL,
  `body_zone_id` int(11) NOT NULL,
  `pain_level` int(11) NOT NULL CHECK (`pain_level` between 1 and 10),
  `created_at` timestamp NOT NULL DEFAULT current_timestamp()
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

--
-- Dumping data for table `painreport`
--

INSERT INTO `painreport` (`pain_report_id`, `user_id`, `body_zone_id`, `pain_level`, `created_at`) VALUES
(6, 2, 8, 5, '2026-05-25 14:15:04'),
(7, 2, 5, 10, '2026-05-25 14:17:43'),
(8, 2, 2, 10, '2026-05-25 14:17:45'),
(9, 2, 7, 10, '2026-05-25 14:22:37'),
(10, 2, 9, 10, '2026-05-25 14:22:38'),
(11, 2, 8, 10, '2026-05-25 14:22:38'),
(12, 2, 10, 10, '2026-05-25 14:22:38'),
(13, 2, 3, 10, '2026-05-25 14:22:39'),
(14, 2, 1, 10, '2026-05-25 14:22:40'),
(15, 2, 2, 10, '2026-05-25 14:23:28'),
(16, 2, 2, 10, '2026-05-25 14:23:33'),
(17, 2, 10, 10, '2026-05-25 14:23:34'),
(18, 2, 8, 10, '2026-05-25 14:23:35'),
(19, 7, 4, 5, '2026-05-25 14:41:46'),
(20, 3, 8, 5, '2026-05-25 15:23:22'),
(21, 3, 2, 5, '2026-05-25 15:23:24'),
(22, 3, 8, 5, '2026-05-25 15:23:42'),
(23, 3, 2, 5, '2026-05-25 15:23:44'),
(24, 3, 2, 5, '2026-05-25 15:24:30'),
(25, 3, 1, 5, '2026-05-25 15:24:31'),
(26, 3, 2, 5, '2026-05-25 15:24:32'),
(27, 3, 2, 5, '2026-05-25 15:24:33'),
(28, 3, 10, 5, '2026-05-25 15:24:36'),
(29, 3, 7, 5, '2026-05-25 15:24:36'),
(30, 3, 8, 5, '2026-05-25 15:24:54');

-- --------------------------------------------------------

--
-- Table structure for table `playersession`
--

CREATE TABLE `playersession` (
  `player_session_id` int(11) NOT NULL,
  `session_id` int(11) NOT NULL,
  `user_id` int(11) NOT NULL,
  `perceived_rpe` int(11) NOT NULL CHECK (`perceived_rpe` between 1 and 10),
  `workload` int(11) NOT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

--
-- Dumping data for table `playersession`
--

INSERT INTO `playersession` (`player_session_id`, `session_id`, `user_id`, `perceived_rpe`, `workload`) VALUES
(34, 34, 2, 6, 270),
(35, 35, 2, 5, 240),
(36, 36, 2, 4, 236),
(37, 37, 2, 5, 250),
(38, 38, 2, 6, 348),
(39, 39, 2, 6, 360),
(40, 40, 2, 4, 200),
(41, 41, 2, 5, 240),
(42, 42, 2, 6, 354),
(43, 43, 2, 4, 232),
(44, 44, 2, 5, 275),
(45, 45, 2, 6, 318),
(46, 46, 2, 5, 250),
(47, 47, 2, 5, 275),
(48, 48, 2, 5, 275),
(49, 49, 2, 6, 330),
(50, 50, 2, 5, 245),
(51, 51, 2, 5, 265),
(52, 52, 2, 5, 255),
(53, 53, 2, 5, 240),
(54, 54, 2, 6, 300),
(55, 55, 2, 7, 707),
(56, 56, 2, 9, 990),
(57, 57, 2, 9, 1080),
(58, 58, 2, 8, 720),
(59, 59, 2, 7, 679),
(60, 60, 2, 7, 777),
(61, 61, 2, 9, 963),
(62, 62, 2, 9, 1080),
(63, 63, 2, 7, 2800),
(64, 64, 2, 8, 960),
(65, 65, 2, 7, 3500),
(66, 66, 2, 7, 420),
(67, 67, 2, 6, 90),
(75, 75, 2, 7, 875),
(79, 79, 2, 5, 50),
(80, 80, 2, 5, 250),
(81, 80, 6, 5, 250),
(82, 81, 2, 5, 350),
(83, 81, 6, 5, 350),
(84, 82, 2, 7, 84),
(85, 82, 6, 7, 84),
(86, 82, 7, 7, 84),
(87, 83, 2, 7, 42);

-- --------------------------------------------------------

--
-- Table structure for table `playerstatus`
--

CREATE TABLE `playerstatus` (
  `status_id` int(11) NOT NULL,
  `user_id` int(11) NOT NULL,
  `status` enum('fit','injured','inactive') DEFAULT 'fit',
  `acwr` float DEFAULT 0,
  `wellness` int(11) DEFAULT 0,
  `injury_risk` varchar(50) DEFAULT 'Low',
  `updated_at` timestamp NOT NULL DEFAULT current_timestamp() ON UPDATE current_timestamp()
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

--
-- Dumping data for table `playerstatus`
--

INSERT INTO `playerstatus` (`status_id`, `user_id`, `status`, `acwr`, `wellness`, `injury_risk`, `updated_at`) VALUES
(7, 2, 'injured', 0.42, 0, '0.43', '2026-05-25 16:00:40'),
(460, 3, 'fit', 0, 0, 'Low', '2026-05-25 15:51:28');

-- --------------------------------------------------------

--
-- Table structure for table `recommendation`
--

CREATE TABLE `recommendation` (
  `recommendation_id` int(11) NOT NULL,
  `body_zone_id` int(11) NOT NULL,
  `description` text NOT NULL,
  `repetitions` int(11) DEFAULT NULL,
  `advice` text DEFAULT NULL,
  `video_url` varchar(255) DEFAULT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

--
-- Dumping data for table `recommendation`
--

INSERT INTO `recommendation` (`recommendation_id`, `body_zone_id`, `description`, `repetitions`, `advice`, `video_url`) VALUES
(1, 1, 'Elevaciones de talón excéntricas', 3, 'Sube con dos piernas, baja solo con una. 15 repeticiones. Controla la bajada en 3 segundos.', 'https://youtu.be/-L9zpbGtgXU?si=vdp_vVLKL-c1t4F5'),
(2, 1, 'Estiramiento de gemelo en pared', 3, 'Rodilla extendida, talón apoyado en el suelo. Mantén 30 segundos por pierna. No fuerces si hay dolor.', 'https://youtu.be/TyZAmDcD6mM?si=MDxsJn7yePz0Lh8u'),
(3, 1, 'Reposo y crioterapia en pantorrilla', NULL, 'Aplica hielo 15 min cada 2h. Posible distensión. Evita carrera y saltos. Valora con fisioterapeuta.', 'https://youtu.be/jrMdMngdKbw?si=MJ17gxpUhgADevIQ'),
(4, 2, 'Estiramiento de isquiotibiales con banda', 3, 'Tumbado boca arriba, rodilla extendida. Mantén 30 segundos por pierna. Espalda pegada al suelo.', 'https://youtu.be/CLQUOJZlJNM?si=zV5eFuMCtrr1vs6q'),
(5, 2, 'Nordic curl asistido con banda elástica', 3, 'Controla la fase excéntrica (bajada). Para antes de notar tensión excesiva. 8 repeticiones.', 'https://youtu.be/K3nhZnmDWE0?si=p0vAQborSANZfPMy'),
(6, 2, 'Reposo y crioterapia en bíceps femoral', NULL, 'Evita cualquier ejercicio que genere tensión en la parte posterior del muslo. Consulta con profesional.', 'https://youtu.be/K3TuepAUjHw?si=2fqlx2XXMQL_ojoU'),
(7, 3, 'Sentadilla isométrica en pared (wall sit)', 3, 'Rodilla a 90°, talones apoyados en el suelo. Mantén 30 segundos. Sin dolor agudo.', 'https://youtu.be/xLpqXW2We-A?si=2hGUpxpo1CLLCpnE'),
(8, 3, 'Estiramiento de cuádriceps de pie', 3, 'Agarra el tobillo, pelvis neutra. Apóyate en una pared si es necesario. 30 segundos por pierna.', 'https://youtu.be/0JFolCnu3vI?si=q7lUreRkBG0DLwTX'),
(9, 3, 'Reposo y crioterapia en cuádriceps', NULL, 'Aplica hielo 15 min cada 2h. Consulta fisioterapeuta si el dolor persiste más de 48h. Evita impacto.', 'https://youtu.be/Be8ctBEHE3o?si=GddDrYFNp-N6awcH'),
(10, 4, 'Plancha frontal (plank)', 3, 'Activa el core sin aguantar la respiración. Progresa de 20 a 60 segundos. Cuerpo alineado.', 'https://youtu.be/d0atctiI7Vw?si=CB63tYbt7ym2wdye'),
(11, 4, 'Dead bug', 3, 'Lumbar pegada al suelo durante todo el ejercicio. Extiende brazo y pierna opuestos. 8 reps por lado.', 'https://youtu.be/XkTtXA3-IqU?si=YZhSGQ3iRGjtWSbf'),
(12, 4, 'Respiración diafragmática', 10, 'Inspira llenando el vientre, expira contrayendo el core. Evita flexiones de tronco con carga.', 'https://youtu.be/rkQSm4E33k4?si=xMsSazPI32abjyFC'),
(13, 5, 'Flexiones de pecho con rodillas apoyadas', 3, 'Cuerpo alineado de rodillas a hombros. Rango de movimiento completo sin dolor. 12 repeticiones.', 'https://youtu.be/NhtUptsdnbw?si=3EnfS0DBuEigElIZ'),
(14, 5, 'Estiramiento pectoral en marco de puerta', 3, 'Codo a 90°, no fuerces el hombro. Mantén 30 segundos. Nota el estiramiento en el pecho, no en el hombro.', 'https://youtu.be/TufwPKlp31w?si=0dHVIUte0fqcoTFe'),
(15, 5, 'Reposo y crioterapia en pectoral', NULL, 'Descarta lesión en hombro o bíceps proximal. Evita cualquier ejercicio de empuje hasta valorar.', 'https://youtu.be/6O5yzNJ7LlI?si=_pNsavK9kKRHb1D-'),
(16, 6, 'Curl de bíceps con banda elástica', 3, 'Codo pegado al cuerpo, movimiento lento y controlado. 12 repeticiones. Sube 2s, baja 3s.', 'https://youtu.be/2PbsGMc9iKc?si=aqjXu3idTct0ahv5'),
(17, 6, 'Estiramiento de bíceps contra la pared', 3, 'Brazo extendido, palma hacia fuera, apoyada en la pared. Gira el cuerpo suavemente. 20 segundos por brazo.', 'https://youtu.be/t0XCkAd_fvM?si=mENaHBawvBB-LZrl'),
(18, 6, 'Reposo y frío local en bíceps', NULL, 'Evita cargas y movimientos de flexión de codo. Valora si el dolor es en el tendón distal o proximal.', 'https://youtu.be/ayKjLAPaVow?si=NvWFer8mUEtGrvA9'),
(19, 7, 'Extensión de tríceps con banda sobre la cabeza', 3, 'Codos apuntando al techo, movimiento suave y controlado. 12 repeticiones.', 'https://youtu.be/3Sx1Ed2-V-g?si=Nu7Wf-NajsWFbfoa'),
(20, 7, 'Estiramiento de tríceps sobre la cabeza', 3, 'Lleva la mano al centro de la espalda con la otra mano ayudando. Sin forzar el hombro. 20s por lado.', 'https://youtu.be/G7ivd_oxcTE?si=T38Lbd3B6oLwe9-5'),
(21, 7, 'Reposo y frío en tríceps', NULL, 'Consulta si el dolor se localiza en el tendón distal (codo). Evita extensiones de codo con carga.', 'https://youtu.be/PNDVzRJh3uQ?si=MrqdfvLCm7nggPm2'),
(22, 8, 'Remo con banda sentado', 3, 'Retrae las escápulas al final del movimiento. Espalda recta, no te balancees. 12 repeticiones.', 'https://youtu.be/KmpDowjBY2A?si=Vykop47NVjnILQrh'),
(23, 8, 'Estiramiento de dorsal en posición de niño', 3, 'Brazos estirados al frente, cadera hacia los talones. Mantén 30 segundos. Respira profundo.', 'https://youtu.be/cFcNQjKDI58?si=tL8kKV4Plxlj3ob_'),
(24, 8, 'Reposo y calor local en dorsal', NULL, 'Evita tracciones y jalones hasta que mejore. Consulta si el dolor es muy agudo o puntual.', 'https://youtu.be/NkMMx4pZ_i8?si=UZ60jps0hK4LicGx'),
(25, 9, 'Encogimiento de hombros controlado', 3, 'Sube, aguanta 2 segundos, baja lento en 3 segundos. Sin carga excesiva. 12 repeticiones.', 'https://youtu.be/CeZea11H1z0?si=HmYCQK1jZDbgyfPI'),
(26, 9, 'Estiramiento lateral de cuello', 3, 'Lleva la oreja al hombro sin elevar este. Mano opuesta ayuda suavemente. 20 segundos por lado.', 'https://youtu.be/v6SvYcUjM_c?si=zRK6Mx_xw2DY6AJH'),
(27, 9, 'Calor local y relajación del trapecio', NULL, 'Evita pesos sobre hombros y posturas forzadas del cuello. Aplica calor 15 min. Masaje suave.', 'https://youtu.be/f4E_xjN4Y68?si=JO77iU8ZSxKeZA6c'),
(28, 10, 'Movilización lumbar cat-cow (gato-vaca)', 3, 'Movimiento fluido y lento. Sincroniza con la respiración. 10 repeticiones completas.', 'https://youtu.be/xj6AtZa9UXE?si=9wAwTpJTVxla9sgB'),
(29, 10, 'Bird-dog (perro pájaro)', 3, 'Columna neutra, no eleves la cadera al extender. 8 repeticiones por lado. Mantén 3 segundos.', 'https://youtu.be/I2IaLNTUV4Q?si=NJTKSnn4pcKitBAO'),
(30, 10, 'Reposo en posición fetal con almohada entre rodillas', NULL, 'Consulta médico urgente si hay irradiación a la pierna o pérdida de sensibilidad.', 'https://youtu.be/bhCvx2HxACo?si=FWcSQjiAAyUMYCyV');

-- --------------------------------------------------------

--
-- Table structure for table `recommendations_semafor`
--

CREATE TABLE `recommendations_semafor` (
  `id` int(11) NOT NULL,
  `recommendation_id` int(11) NOT NULL,
  `semafor_level` enum('green','yellow','red') NOT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- --------------------------------------------------------

--
-- Table structure for table `role`
--

CREATE TABLE `role` (
  `id_role` int(11) NOT NULL,
  `name` varchar(50) NOT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

--
-- Dumping data for table `role`
--

INSERT INTO `role` (`id_role`, `name`) VALUES
(3, 'admin'),
(2, 'coach'),
(1, 'player');

-- --------------------------------------------------------

--
-- Table structure for table `status_body_zones`
--

CREATE TABLE `status_body_zones` (
  `id` int(11) NOT NULL,
  `status_id` int(11) NOT NULL,
  `body_zone_id` int(11) NOT NULL,
  `zone_status` enum('green','yellow','red') NOT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- --------------------------------------------------------

--
-- Table structure for table `team`
--

CREATE TABLE `team` (
  `team_id` int(11) NOT NULL,
  `name` varchar(100) NOT NULL,
  `access_code` varchar(20) NOT NULL,
  `coach_id` int(11) NOT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

--
-- Dumping data for table `team`
--

INSERT INTO `team` (`team_id`, `name`, `access_code`, `coach_id`) VALUES
(1, 'Cornella', 'C1ECC5', 3),
(2, 'HOL.A', '3EBFA1', 5);

-- --------------------------------------------------------

--
-- Table structure for table `teammembership`
--

CREATE TABLE `teammembership` (
  `membership_id` int(11) NOT NULL,
  `user_id` int(11) NOT NULL,
  `team_id` int(11) NOT NULL,
  `joined_at` timestamp NOT NULL DEFAULT current_timestamp()
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

--
-- Dumping data for table `teammembership`
--

INSERT INTO `teammembership` (`membership_id`, `user_id`, `team_id`, `joined_at`) VALUES
(1, 2, 1, '2026-05-06 13:49:35'),
(2, 4, 2, '2026-05-19 16:13:05'),
(3, 2, 2, '2026-05-19 16:13:27'),
(4, 6, 1, '2026-05-21 15:19:11'),
(5, 7, 1, '2026-05-21 15:21:42');

-- --------------------------------------------------------

--
-- Table structure for table `trainingsession`
--

CREATE TABLE `trainingsession` (
  `session_id` int(11) NOT NULL,
  `team_id` int(11) DEFAULT NULL,
  `created_by` int(11) DEFAULT NULL,
  `date` date NOT NULL,
  `duration_minutes` int(11) NOT NULL,
  `session_type` enum('individual','collective') NOT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

--
-- Dumping data for table `trainingsession`
--

INSERT INTO `trainingsession` (`session_id`, `team_id`, `created_by`, `date`, `duration_minutes`, `session_type`) VALUES
(1, NULL, NULL, '2026-04-03', 60, 'individual'),
(2, NULL, NULL, '2026-05-03', 60, 'individual'),
(3, NULL, NULL, '2026-04-03', 60, 'individual'),
(4, NULL, NULL, '2026-05-03', 60, 'individual'),
(5, NULL, NULL, '2026-04-03', 60, 'individual'),
(6, NULL, NULL, '2026-04-08', 60, 'individual'),
(7, NULL, NULL, '2026-04-13', 60, 'individual'),
(8, NULL, NULL, '2026-04-18', 60, 'individual'),
(9, NULL, NULL, '2026-04-23', 60, 'individual'),
(10, NULL, NULL, '2026-04-28', 60, 'individual'),
(11, NULL, NULL, '2026-05-03', 80, 'individual'),
(34, NULL, 2, '2026-04-06', 45, 'individual'),
(35, NULL, 2, '2026-04-07', 48, 'individual'),
(36, NULL, 2, '2026-04-08', 59, 'individual'),
(37, NULL, 2, '2026-04-09', 50, 'individual'),
(38, NULL, 2, '2026-04-10', 58, 'individual'),
(39, NULL, 2, '2026-04-11', 60, 'individual'),
(40, NULL, 2, '2026-04-12', 50, 'individual'),
(41, NULL, 2, '2026-04-13', 48, 'individual'),
(42, NULL, 2, '2026-04-14', 59, 'individual'),
(43, NULL, 2, '2026-04-15', 58, 'individual'),
(44, NULL, 2, '2026-04-16', 55, 'individual'),
(45, NULL, 2, '2026-04-17', 53, 'individual'),
(46, NULL, 2, '2026-04-18', 50, 'individual'),
(47, NULL, 2, '2026-04-19', 55, 'individual'),
(48, NULL, 2, '2026-04-20', 55, 'individual'),
(49, NULL, 2, '2026-04-21', 55, 'individual'),
(50, NULL, 2, '2026-04-22', 49, 'individual'),
(51, NULL, 2, '2026-04-23', 53, 'individual'),
(52, NULL, 2, '2026-04-24', 51, 'individual'),
(53, NULL, 2, '2026-04-25', 48, 'individual'),
(54, NULL, 2, '2026-04-26', 50, 'individual'),
(55, NULL, 2, '2026-04-27', 101, 'individual'),
(56, NULL, 2, '2026-04-28', 110, 'individual'),
(57, NULL, 2, '2026-04-29', 120, 'individual'),
(58, NULL, 2, '2026-04-30', 90, 'individual'),
(59, NULL, 2, '2026-05-01', 97, 'individual'),
(60, NULL, 2, '2026-05-02', 111, 'individual'),
(61, NULL, 2, '2026-05-03', 107, 'individual'),
(62, NULL, 2, '2026-05-03', 120, 'individual'),
(63, NULL, 2, '2026-05-03', 400, 'individual'),
(64, NULL, 2, '2026-05-03', 120, 'individual'),
(65, NULL, 2, '2026-05-03', 500, 'individual'),
(66, NULL, 2, '2026-05-04', 60, 'individual'),
(67, NULL, 2, '2026-05-04', 15, 'individual'),
(73, 1, 3, '2026-05-20', 300, 'collective'),
(75, NULL, 2, '2026-05-20', 125, 'individual'),
(77, 1, 3, '2026-05-20', 300, 'collective'),
(78, 1, 3, '2026-05-21', 300, 'collective'),
(79, 1, 3, '2026-05-21', 10, 'collective'),
(80, 1, 3, '2026-05-21', 50, 'collective'),
(81, 1, 3, '2026-05-21', 70, 'collective'),
(82, 1, 3, '2026-05-25', 12, 'collective'),
(83, NULL, 2, '2026-05-25', 6, 'individual');

-- --------------------------------------------------------

--
-- Table structure for table `user`
--

CREATE TABLE `user` (
  `user_id` int(11) NOT NULL,
  `name` varchar(100) NOT NULL,
  `email` varchar(150) NOT NULL,
  `password_hash` varchar(255) NOT NULL,
  `api_token` varchar(64) DEFAULT NULL,
  `created_at` timestamp NOT NULL DEFAULT current_timestamp(),
  `profile_image` varchar(255) DEFAULT 'default_avatar.png'
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

--
-- Dumping data for table `user`
--

INSERT INTO `user` (`user_id`, `name`, `email`, `password_hash`, `api_token`, `created_at`, `profile_image`) VALUES
(2, 'Cristiano', '1707058@uab.cat', '$2y$10$Vkx68JqWFENu.EzasOXzt.b719NPz8Y/syd./NBwu5iHBQp7EbxgG', '6ddb42f2f787a3b4ae68f932c33567173ce768556f1b773069f373ddb2a1747e', '2026-03-31 14:20:37', '1774973902_elBicho.jpg'),
(3, 'Lionel Messi', 'sergiruizpu@gmail.com', '$2y$10$xOPVai8BkDW4PZvecEFJj.tw92rHQEKBM7PLbTVFZ6L9Dl5DGTlBe', '767d93644e1564af4c2f8c472e626077b8faabfa73d0e1b9520799422ec24d8a', '2026-05-06 13:49:06', '1778075599_pessi.jpg'),
(4, 'Prueba', 'Prueba@gmail.com', '$2y$10$lZwqH9QyeebYAw2YLIYgRO6KB7VL8JvedCZIUu5q9qoEa1guR/ERy', 'd6dc64f169f55012377cd7a0edf885bf482c23c662a91be28232b8f24f5b41dd', '2026-05-19 15:39:22', 'default_avatar.png'),
(5, 'Entrenador', 'Entrenador@gmail.com', '$2y$10$plsV.78BSpnI9FGXMeGe3Of3IBeYTrTr5HFGPDdSvsFnNxu1GE2vy', '150f38e537c0a96c520cf1712f319fba2bf9d8bfea392c74a38dc60fed8772b9', '2026-05-19 16:12:25', 'default_avatar.png'),
(6, 'Neymar', 'Neymar@gmail.com', '$2y$10$FskRh5Qktrr47/ymgMmdP.6bVJtvVxsgkLEQ0J/fXAEYrHbAhcM7O', '6297a30a85b82e0bbeb3df05352564296c47fc1646c8c6a8b631d306c595968e', '2026-05-21 15:18:31', '1779377402_twitter_F3l7Vq4WYAIOMHb_(1).jpg.webp'),
(7, 'Grizzy', 'Grizzy@gmail.com', '$2y$10$PvaC25oymzOwRGjoTAFlzeswMfVYgu8TG81wOCojlBjozJV3x232q', '852bc80fc6e119138715352e2dc750e9c5e55d453a06510e01962525663d5a48', '2026-05-21 15:21:16', '1779377483_2026051818274478252.webp');

-- --------------------------------------------------------

--
-- Table structure for table `user_role`
--

CREATE TABLE `user_role` (
  `user_id` int(11) NOT NULL,
  `role_id` int(11) NOT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

--
-- Dumping data for table `user_role`
--

INSERT INTO `user_role` (`user_id`, `role_id`) VALUES
(2, 1),
(3, 1),
(3, 2),
(4, 1),
(5, 2),
(6, 1),
(6, 2),
(7, 1);

-- --------------------------------------------------------

--
-- Table structure for table `wellness`
--

CREATE TABLE `wellness` (
  `wellness_id` int(11) NOT NULL,
  `user_id` int(11) NOT NULL,
  `date` date NOT NULL,
  `sleep_quality` int(11) NOT NULL CHECK (`sleep_quality` between 0 and 10),
  `fatigue` int(11) NOT NULL CHECK (`fatigue` between 0 and 10),
  `muscle_soreness` int(11) NOT NULL CHECK (`muscle_soreness` between 0 and 10),
  `mood` int(11) NOT NULL CHECK (`mood` between 0 and 10),
  `rest_day` tinyint(1) DEFAULT 0
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

--
-- Dumping data for table `wellness`
--

INSERT INTO `wellness` (`wellness_id`, `user_id`, `date`, `sleep_quality`, `fatigue`, `muscle_soreness`, `mood`, `rest_day`) VALUES
(30, 2, '2026-04-06', 7, 3, 3, 9, 0),
(31, 2, '2026-04-07', 0, 4, 2, 8, 0),
(32, 2, '2026-04-08', 8, 5, 3, 9, 0),
(33, 2, '2026-04-09', 9, 5, 2, 10, 0),
(34, 2, '2026-04-10', 8, 3, 3, 9, 0),
(35, 2, '2026-04-11', 7, 3, 4, 8, 0),
(36, 2, '2026-04-12', 9, 4, 4, 9, 0),
(37, 2, '2026-04-13', 9, 4, 3, 10, 0),
(38, 2, '2026-04-14', 9, 5, 3, 8, 0),
(39, 2, '2026-04-15', 7, 3, 4, 8, 0),
(40, 2, '2026-04-16', 7, 4, 3, 10, 0),
(41, 2, '2026-04-17', 8, 5, 4, 9, 0),
(42, 2, '2026-04-18', 8, 3, 4, 10, 0),
(43, 2, '2026-04-19', 7, 3, 4, 9, 0),
(44, 2, '2026-04-20', 8, 4, 3, 9, 0),
(45, 2, '2026-04-21', 9, 4, 3, 9, 0),
(46, 2, '2026-04-22', 9, 3, 2, 10, 0),
(47, 2, '2026-04-23', 8, 5, 3, 10, 0),
(48, 2, '2026-04-24', 9, 5, 3, 8, 0),
(49, 2, '2026-04-25', 9, 3, 4, 9, 0),
(50, 2, '2026-04-26', 9, 5, 2, 9, 0),
(51, 2, '2026-04-27', 5, 9, 7, 5, 0),
(52, 2, '2026-04-28', 5, 7, 8, 6, 0),
(53, 2, '2026-04-29', 5, 8, 6, 5, 0),
(54, 2, '2026-04-30', 5, 9, 6, 6, 0),
(55, 2, '2026-05-01', 5, 8, 7, 5, 0),
(56, 2, '2026-05-02', 4, 7, 6, 5, 0),
(57, 2, '2026-05-03', 5, 9, 7, 6, 0),
(66, 2, '2026-05-11', 10, 1, 1, 10, 0),
(67, 2, '2026-05-17', 4, 2, 9, 5, 0),
(68, 4, '2026-05-19', 2, 7, 0, 6, 0),
(69, 2, '2026-05-19', 3, 7, 2, 5, 0),
(72, 2, '2026-05-20', 0, 10, 10, 0, 0),
(73, 2, '2026-05-21', 0, 10, 10, 0, 0),
(74, 6, '2026-05-21', 5, 5, 5, 5, 0),
(75, 7, '2026-05-21', 5, 5, 5, 5, 0),
(76, 2, '2026-05-22', 5, 5, 5, 5, 0),
(85, 2, '2026-05-25', 5, 5, 10, 5, 0);

--
-- Indexes for dumped tables
--

--
-- Indexes for table `alert`
--
ALTER TABLE `alert`
  ADD PRIMARY KEY (`alert_id`),
  ADD KEY `user_id` (`user_id`);

--
-- Indexes for table `bodyzone`
--
ALTER TABLE `bodyzone`
  ADD PRIMARY KEY (`body_zone_id`);

--
-- Indexes for table `painreport`
--
ALTER TABLE `painreport`
  ADD PRIMARY KEY (`pain_report_id`),
  ADD KEY `user_id` (`user_id`),
  ADD KEY `body_zone_id` (`body_zone_id`);

--
-- Indexes for table `playersession`
--
ALTER TABLE `playersession`
  ADD PRIMARY KEY (`player_session_id`),
  ADD KEY `session_id` (`session_id`),
  ADD KEY `user_id` (`user_id`);

--
-- Indexes for table `playerstatus`
--
ALTER TABLE `playerstatus`
  ADD PRIMARY KEY (`status_id`),
  ADD UNIQUE KEY `user_id` (`user_id`);

--
-- Indexes for table `recommendation`
--
ALTER TABLE `recommendation`
  ADD PRIMARY KEY (`recommendation_id`),
  ADD KEY `body_zone_id` (`body_zone_id`);

--
-- Indexes for table `recommendations_semafor`
--
ALTER TABLE `recommendations_semafor`
  ADD PRIMARY KEY (`id`),
  ADD KEY `recommendation_id` (`recommendation_id`);

--
-- Indexes for table `role`
--
ALTER TABLE `role`
  ADD PRIMARY KEY (`id_role`),
  ADD UNIQUE KEY `name` (`name`);

--
-- Indexes for table `status_body_zones`
--
ALTER TABLE `status_body_zones`
  ADD PRIMARY KEY (`id`),
  ADD KEY `status_id` (`status_id`),
  ADD KEY `body_zone_id` (`body_zone_id`);

--
-- Indexes for table `team`
--
ALTER TABLE `team`
  ADD PRIMARY KEY (`team_id`),
  ADD UNIQUE KEY `access_code` (`access_code`),
  ADD KEY `coach_id` (`coach_id`);

--
-- Indexes for table `teammembership`
--
ALTER TABLE `teammembership`
  ADD PRIMARY KEY (`membership_id`),
  ADD UNIQUE KEY `user_id` (`user_id`,`team_id`),
  ADD KEY `team_id` (`team_id`);

--
-- Indexes for table `trainingsession`
--
ALTER TABLE `trainingsession`
  ADD PRIMARY KEY (`session_id`),
  ADD KEY `team_id` (`team_id`),
  ADD KEY `created_by` (`created_by`);

--
-- Indexes for table `user`
--
ALTER TABLE `user`
  ADD PRIMARY KEY (`user_id`),
  ADD UNIQUE KEY `email` (`email`),
  ADD UNIQUE KEY `api_token` (`api_token`);

--
-- Indexes for table `user_role`
--
ALTER TABLE `user_role`
  ADD PRIMARY KEY (`user_id`,`role_id`),
  ADD KEY `role_id` (`role_id`);

--
-- Indexes for table `wellness`
--
ALTER TABLE `wellness`
  ADD PRIMARY KEY (`wellness_id`),
  ADD UNIQUE KEY `user_id` (`user_id`,`date`);

--
-- AUTO_INCREMENT for dumped tables
--

--
-- AUTO_INCREMENT for table `alert`
--
ALTER TABLE `alert`
  MODIFY `alert_id` int(11) NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=11;

--
-- AUTO_INCREMENT for table `bodyzone`
--
ALTER TABLE `bodyzone`
  MODIFY `body_zone_id` int(11) NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=11;

--
-- AUTO_INCREMENT for table `painreport`
--
ALTER TABLE `painreport`
  MODIFY `pain_report_id` int(11) NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=31;

--
-- AUTO_INCREMENT for table `playersession`
--
ALTER TABLE `playersession`
  MODIFY `player_session_id` int(11) NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=88;

--
-- AUTO_INCREMENT for table `playerstatus`
--
ALTER TABLE `playerstatus`
  MODIFY `status_id` int(11) NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=543;

--
-- AUTO_INCREMENT for table `recommendation`
--
ALTER TABLE `recommendation`
  MODIFY `recommendation_id` int(11) NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=31;

--
-- AUTO_INCREMENT for table `recommendations_semafor`
--
ALTER TABLE `recommendations_semafor`
  MODIFY `id` int(11) NOT NULL AUTO_INCREMENT;

--
-- AUTO_INCREMENT for table `role`
--
ALTER TABLE `role`
  MODIFY `id_role` int(11) NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=4;

--
-- AUTO_INCREMENT for table `status_body_zones`
--
ALTER TABLE `status_body_zones`
  MODIFY `id` int(11) NOT NULL AUTO_INCREMENT;

--
-- AUTO_INCREMENT for table `team`
--
ALTER TABLE `team`
  MODIFY `team_id` int(11) NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=4;

--
-- AUTO_INCREMENT for table `teammembership`
--
ALTER TABLE `teammembership`
  MODIFY `membership_id` int(11) NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=8;

--
-- AUTO_INCREMENT for table `trainingsession`
--
ALTER TABLE `trainingsession`
  MODIFY `session_id` int(11) NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=84;

--
-- AUTO_INCREMENT for table `user`
--
ALTER TABLE `user`
  MODIFY `user_id` int(11) NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=8;

--
-- AUTO_INCREMENT for table `wellness`
--
ALTER TABLE `wellness`
  MODIFY `wellness_id` int(11) NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=86;

--
-- Constraints for dumped tables
--

--
-- Constraints for table `alert`
--
ALTER TABLE `alert`
  ADD CONSTRAINT `alert_ibfk_1` FOREIGN KEY (`user_id`) REFERENCES `user` (`user_id`) ON DELETE CASCADE;

--
-- Constraints for table `painreport`
--
ALTER TABLE `painreport`
  ADD CONSTRAINT `painreport_ibfk_1` FOREIGN KEY (`user_id`) REFERENCES `user` (`user_id`) ON DELETE CASCADE,
  ADD CONSTRAINT `painreport_ibfk_2` FOREIGN KEY (`body_zone_id`) REFERENCES `bodyzone` (`body_zone_id`) ON DELETE CASCADE;

--
-- Constraints for table `playersession`
--
ALTER TABLE `playersession`
  ADD CONSTRAINT `playersession_ibfk_1` FOREIGN KEY (`session_id`) REFERENCES `trainingsession` (`session_id`) ON DELETE CASCADE,
  ADD CONSTRAINT `playersession_ibfk_2` FOREIGN KEY (`user_id`) REFERENCES `user` (`user_id`) ON DELETE CASCADE;

--
-- Constraints for table `playerstatus`
--
ALTER TABLE `playerstatus`
  ADD CONSTRAINT `playerstatus_ibfk_1` FOREIGN KEY (`user_id`) REFERENCES `user` (`user_id`) ON DELETE CASCADE;

--
-- Constraints for table `recommendation`
--
ALTER TABLE `recommendation`
  ADD CONSTRAINT `recommendation_ibfk_1` FOREIGN KEY (`body_zone_id`) REFERENCES `bodyzone` (`body_zone_id`) ON DELETE CASCADE;

--
-- Constraints for table `recommendations_semafor`
--
ALTER TABLE `recommendations_semafor`
  ADD CONSTRAINT `recommendations_semafor_ibfk_1` FOREIGN KEY (`recommendation_id`) REFERENCES `recommendation` (`recommendation_id`) ON DELETE CASCADE;

--
-- Constraints for table `status_body_zones`
--
ALTER TABLE `status_body_zones`
  ADD CONSTRAINT `status_body_zones_ibfk_1` FOREIGN KEY (`status_id`) REFERENCES `playerstatus` (`status_id`) ON DELETE CASCADE,
  ADD CONSTRAINT `status_body_zones_ibfk_2` FOREIGN KEY (`body_zone_id`) REFERENCES `bodyzone` (`body_zone_id`) ON DELETE CASCADE;

--
-- Constraints for table `team`
--
ALTER TABLE `team`
  ADD CONSTRAINT `team_ibfk_1` FOREIGN KEY (`coach_id`) REFERENCES `user` (`user_id`) ON DELETE CASCADE;

--
-- Constraints for table `teammembership`
--
ALTER TABLE `teammembership`
  ADD CONSTRAINT `teammembership_ibfk_1` FOREIGN KEY (`user_id`) REFERENCES `user` (`user_id`) ON DELETE CASCADE,
  ADD CONSTRAINT `teammembership_ibfk_2` FOREIGN KEY (`team_id`) REFERENCES `team` (`team_id`) ON DELETE CASCADE;

--
-- Constraints for table `trainingsession`
--
ALTER TABLE `trainingsession`
  ADD CONSTRAINT `trainingsession_ibfk_1` FOREIGN KEY (`team_id`) REFERENCES `team` (`team_id`) ON DELETE CASCADE,
  ADD CONSTRAINT `trainingsession_ibfk_2` FOREIGN KEY (`created_by`) REFERENCES `user` (`user_id`) ON DELETE SET NULL;

--
-- Constraints for table `user_role`
--
ALTER TABLE `user_role`
  ADD CONSTRAINT `user_role_ibfk_1` FOREIGN KEY (`user_id`) REFERENCES `user` (`user_id`) ON DELETE CASCADE,
  ADD CONSTRAINT `user_role_ibfk_2` FOREIGN KEY (`role_id`) REFERENCES `role` (`id_role`) ON DELETE CASCADE;

--
-- Constraints for table `wellness`
--
ALTER TABLE `wellness`
  ADD CONSTRAINT `wellness_ibfk_1` FOREIGN KEY (`user_id`) REFERENCES `user` (`user_id`) ON DELETE CASCADE;
COMMIT;

/*!40101 SET CHARACTER_SET_CLIENT=@OLD_CHARACTER_SET_CLIENT */;
/*!40101 SET CHARACTER_SET_RESULTS=@OLD_CHARACTER_SET_RESULTS */;
/*!40101 SET COLLATION_CONNECTION=@OLD_COLLATION_CONNECTION */;
