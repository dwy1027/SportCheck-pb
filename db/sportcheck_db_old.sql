-- phpMyAdmin SQL Dump
-- version 5.2.1
-- https://www.phpmyadmin.net/
--
-- Servidor: 127.0.0.1
-- Tiempo de generación: 21-05-2026 a las 18:38:24
-- Versión del servidor: 10.4.32-MariaDB
-- Versión de PHP: 8.2.12

SET SQL_MODE = "NO_AUTO_VALUE_ON_ZERO";
START TRANSACTION;
SET time_zone = "+00:00";


/*!40101 SET @OLD_CHARACTER_SET_CLIENT=@@CHARACTER_SET_CLIENT */;
/*!40101 SET @OLD_CHARACTER_SET_RESULTS=@@CHARACTER_SET_RESULTS */;
/*!40101 SET @OLD_COLLATION_CONNECTION=@@COLLATION_CONNECTION */;
/*!40101 SET NAMES utf8mb4 */;

--
-- Base de datos: `sportcheck_db`
--

-- --------------------------------------------------------

--
-- Estructura de tabla para la tabla `alert`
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
-- Volcado de datos para la tabla `alert`
--

INSERT INTO `alert` (`alert_id`, `user_id`, `type`, `message`, `created_at`, `resolved`, `resolved_coach`) VALUES
(4, 2, 'igr_yellow', 'El IGR del jugador ha entrado en Zona Amarilla (0.55).', '2026-05-21 16:23:55', 1, 1),
(6, 2, 'igr_yellow', 'El IGR del jugador ha entrado en Zona Amarilla (0.75).', '2026-05-21 16:26:37', 1, 1),
(7, 2, 'igr_red', 'El IGR del jugador ha entrado en Zona Roja (1). Riesgo elevado.', '2026-05-21 16:28:29', 1, 1),
(8, 2, 'muscle_soreness', 'El jugador ha reportado dolor muscular elevado (10).', '2026-05-21 16:28:54', 1, 1),
(9, 2, 'consecutive_fatigue', 'El jugador ha reportado fatiga > 8 durante 3 días consecutivos.', '2026-05-21 16:30:05', 1, 1);

-- --------------------------------------------------------

--
-- Estructura de tabla para la tabla `bodyzone`
--

CREATE TABLE `bodyzone` (
  `body_zone_id` int(11) NOT NULL,
  `name` varchar(50) NOT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

--
-- Volcado de datos para la tabla `bodyzone`
--

INSERT INTO `bodyzone` (`body_zone_id`, `name`) VALUES
(2, 'Bíceps femoral');

-- --------------------------------------------------------

--
-- Estructura de tabla para la tabla `painreport`
--

CREATE TABLE `painreport` (
  `pain_report_id` int(11) NOT NULL,
  `user_id` int(11) NOT NULL,
  `body_zone_id` int(11) NOT NULL,
  `pain_level` int(11) NOT NULL CHECK (`pain_level` between 1 and 10),
  `created_at` timestamp NOT NULL DEFAULT current_timestamp()
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

--
-- Volcado de datos para la tabla `painreport`
--

INSERT INTO `painreport` (`pain_report_id`, `user_id`, `body_zone_id`, `pain_level`, `created_at`) VALUES
(2, 2, 2, 7, '2026-04-27 16:51:25'),
(3, 2, 2, 8, '2026-04-28 16:51:25'),
(4, 2, 2, 7, '2026-05-01 16:51:25'),
(5, 2, 2, 7, '2026-05-03 16:51:25');

-- --------------------------------------------------------

--
-- Estructura de tabla para la tabla `playersession`
--

CREATE TABLE `playersession` (
  `player_session_id` int(11) NOT NULL,
  `session_id` int(11) NOT NULL,
  `user_id` int(11) NOT NULL,
  `perceived_rpe` int(11) NOT NULL CHECK (`perceived_rpe` between 1 and 10),
  `workload` int(11) NOT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

--
-- Volcado de datos para la tabla `playersession`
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
(68, 69, 2, 8, 720),
(69, 70, 2, 4, 60),
(70, 71, 2, 5, 150),
(71, 72, 2, 3, 120),
(73, 80, 2, 10, 1200),
(76, 83, 2, 10, 3000),
(77, 84, 2, 10, 1200),
(78, 85, 2, 10, 1200),
(79, 86, 2, 10, 30000),
(80, 87, 2, 10, 300000),
(81, 88, 2, 10, 300000),
(82, 89, 2, 10, 3000000);

-- --------------------------------------------------------

--
-- Estructura de tabla para la tabla `playerstatus`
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
-- Volcado de datos para la tabla `playerstatus`
--

INSERT INTO `playerstatus` (`status_id`, `user_id`, `status`, `acwr`, `wellness`, `injury_risk`, `updated_at`) VALUES
(7, 2, 'fit', 3.98, 0, '1', '2026-05-21 16:32:53');

-- --------------------------------------------------------

--
-- Estructura de tabla para la tabla `recommendation`
--

CREATE TABLE `recommendation` (
  `recommendation_id` int(11) NOT NULL,
  `body_zone_id` int(11) NOT NULL,
  `description` text NOT NULL,
  `repetitions` int(11) DEFAULT NULL,
  `advice` text DEFAULT NULL,
  `video_url` varchar(255) DEFAULT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- --------------------------------------------------------

--
-- Estructura de tabla para la tabla `recommendations_semafor`
--

CREATE TABLE `recommendations_semafor` (
  `id` int(11) NOT NULL,
  `recommendation_id` int(11) NOT NULL,
  `semafor_level` enum('green','yellow','red') NOT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- --------------------------------------------------------

--
-- Estructura de tabla para la tabla `role`
--

CREATE TABLE `role` (
  `id_role` int(11) NOT NULL,
  `name` varchar(50) NOT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

--
-- Volcado de datos para la tabla `role`
--

INSERT INTO `role` (`id_role`, `name`) VALUES
(3, 'admin'),
(2, 'coach'),
(1, 'player');

-- --------------------------------------------------------

--
-- Estructura de tabla para la tabla `status_body_zones`
--

CREATE TABLE `status_body_zones` (
  `id` int(11) NOT NULL,
  `status_id` int(11) NOT NULL,
  `body_zone_id` int(11) NOT NULL,
  `zone_status` enum('green','yellow','red') NOT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- --------------------------------------------------------

--
-- Estructura de tabla para la tabla `team`
--

CREATE TABLE `team` (
  `team_id` int(11) NOT NULL,
  `name` varchar(100) NOT NULL,
  `access_code` varchar(20) NOT NULL,
  `coach_id` int(11) NOT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

--
-- Volcado de datos para la tabla `team`
--

INSERT INTO `team` (`team_id`, `name`, `access_code`, `coach_id`) VALUES
(1, 'Cornella', 'C1ECC5', 3);

-- --------------------------------------------------------

--
-- Estructura de tabla para la tabla `teammembership`
--

CREATE TABLE `teammembership` (
  `membership_id` int(11) NOT NULL,
  `user_id` int(11) NOT NULL,
  `team_id` int(11) NOT NULL,
  `joined_at` timestamp NOT NULL DEFAULT current_timestamp()
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

--
-- Volcado de datos para la tabla `teammembership`
--

INSERT INTO `teammembership` (`membership_id`, `user_id`, `team_id`, `joined_at`) VALUES
(1, 2, 1, '2026-05-06 13:49:35');

-- --------------------------------------------------------

--
-- Estructura de tabla para la tabla `trainingsession`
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
-- Volcado de datos para la tabla `trainingsession`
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
(68, 1, 3, '2026-05-20', 120, 'collective'),
(69, 1, 3, '2026-05-20', 90, 'collective'),
(70, 1, 3, '2026-05-20', 15, 'collective'),
(71, NULL, 2, '2026-05-20', 30, 'individual'),
(72, NULL, 2, '2026-05-20', 40, 'individual'),
(80, NULL, 2, '2026-05-21', 120, 'individual'),
(83, NULL, 2, '2026-05-21', 300, 'individual'),
(84, NULL, 2, '2026-05-21', 120, 'individual'),
(85, NULL, 2, '2026-05-21', 120, 'individual'),
(86, NULL, 2, '2026-05-21', 3000, 'individual'),
(87, NULL, 2, '2026-05-21', 30000, 'individual'),
(88, NULL, 2, '2026-05-21', 30000, 'individual'),
(89, NULL, 2, '2026-05-21', 300000, 'individual');

-- --------------------------------------------------------

--
-- Estructura de tabla para la tabla `user`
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
-- Volcado de datos para la tabla `user`
--

INSERT INTO `user` (`user_id`, `name`, `email`, `password_hash`, `api_token`, `created_at`, `profile_image`) VALUES
(2, 'Cristiano', '1707058@uab.cat', '$2y$10$Vkx68JqWFENu.EzasOXzt.b719NPz8Y/syd./NBwu5iHBQp7EbxgG', '70aab048f5147b2aea989bde00ee190ce6deea9bfe15ed383bc502ca06a7f809', '2026-03-31 14:20:37', '1774973902_elBicho.jpg'),
(3, 'Lionel Messi', 'sergiruizpu@gmail.com', '$2y$10$xOPVai8BkDW4PZvecEFJj.tw92rHQEKBM7PLbTVFZ6L9Dl5DGTlBe', '66daca329d228947b4a0285aed0d68c0c4c6515ee721c2f2cf5f0c445819cbdb', '2026-05-06 13:49:06', '1778075599_pessi.jpg');

-- --------------------------------------------------------

--
-- Estructura de tabla para la tabla `user_role`
--

CREATE TABLE `user_role` (
  `user_id` int(11) NOT NULL,
  `role_id` int(11) NOT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

--
-- Volcado de datos para la tabla `user_role`
--

INSERT INTO `user_role` (`user_id`, `role_id`) VALUES
(2, 1),
(2, 2),
(3, 2);

-- --------------------------------------------------------

--
-- Estructura de tabla para la tabla `wellness`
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
-- Volcado de datos para la tabla `wellness`
--

INSERT INTO `wellness` (`wellness_id`, `user_id`, `date`, `sleep_quality`, `fatigue`, `muscle_soreness`, `mood`, `rest_day`) VALUES
(30, 2, '2026-04-06', 7, 3, 3, 9, 0),
(31, 2, '2026-04-07', 7, 4, 2, 8, 0),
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
(71, 2, '2026-05-19', 1, 9, 8, 3, 1),
(78, 2, '2026-05-20', 5, 9, 5, 5, 0),
(83, 2, '2026-05-21', 0, 10, 10, 0, 0);

--
-- Índices para tablas volcadas
--

--
-- Indices de la tabla `alert`
--
ALTER TABLE `alert`
  ADD PRIMARY KEY (`alert_id`),
  ADD KEY `user_id` (`user_id`);

--
-- Indices de la tabla `bodyzone`
--
ALTER TABLE `bodyzone`
  ADD PRIMARY KEY (`body_zone_id`);

--
-- Indices de la tabla `painreport`
--
ALTER TABLE `painreport`
  ADD PRIMARY KEY (`pain_report_id`),
  ADD KEY `user_id` (`user_id`),
  ADD KEY `body_zone_id` (`body_zone_id`);

--
-- Indices de la tabla `playersession`
--
ALTER TABLE `playersession`
  ADD PRIMARY KEY (`player_session_id`),
  ADD KEY `session_id` (`session_id`),
  ADD KEY `user_id` (`user_id`);

--
-- Indices de la tabla `playerstatus`
--
ALTER TABLE `playerstatus`
  ADD PRIMARY KEY (`status_id`),
  ADD UNIQUE KEY `user_id` (`user_id`);

--
-- Indices de la tabla `recommendation`
--
ALTER TABLE `recommendation`
  ADD PRIMARY KEY (`recommendation_id`),
  ADD KEY `body_zone_id` (`body_zone_id`);

--
-- Indices de la tabla `recommendations_semafor`
--
ALTER TABLE `recommendations_semafor`
  ADD PRIMARY KEY (`id`),
  ADD KEY `recommendation_id` (`recommendation_id`);

--
-- Indices de la tabla `role`
--
ALTER TABLE `role`
  ADD PRIMARY KEY (`id_role`),
  ADD UNIQUE KEY `name` (`name`);

--
-- Indices de la tabla `status_body_zones`
--
ALTER TABLE `status_body_zones`
  ADD PRIMARY KEY (`id`),
  ADD KEY `status_id` (`status_id`),
  ADD KEY `body_zone_id` (`body_zone_id`);

--
-- Indices de la tabla `team`
--
ALTER TABLE `team`
  ADD PRIMARY KEY (`team_id`),
  ADD UNIQUE KEY `access_code` (`access_code`),
  ADD KEY `coach_id` (`coach_id`);

--
-- Indices de la tabla `teammembership`
--
ALTER TABLE `teammembership`
  ADD PRIMARY KEY (`membership_id`),
  ADD UNIQUE KEY `user_id` (`user_id`,`team_id`),
  ADD KEY `team_id` (`team_id`);

--
-- Indices de la tabla `trainingsession`
--
ALTER TABLE `trainingsession`
  ADD PRIMARY KEY (`session_id`),
  ADD KEY `team_id` (`team_id`),
  ADD KEY `created_by` (`created_by`);

--
-- Indices de la tabla `user`
--
ALTER TABLE `user`
  ADD PRIMARY KEY (`user_id`),
  ADD UNIQUE KEY `email` (`email`),
  ADD UNIQUE KEY `api_token` (`api_token`);

--
-- Indices de la tabla `user_role`
--
ALTER TABLE `user_role`
  ADD PRIMARY KEY (`user_id`,`role_id`),
  ADD KEY `role_id` (`role_id`);

--
-- Indices de la tabla `wellness`
--
ALTER TABLE `wellness`
  ADD PRIMARY KEY (`wellness_id`),
  ADD UNIQUE KEY `user_id` (`user_id`,`date`);

--
-- AUTO_INCREMENT de las tablas volcadas
--

--
-- AUTO_INCREMENT de la tabla `alert`
--
ALTER TABLE `alert`
  MODIFY `alert_id` int(11) NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=10;

--
-- AUTO_INCREMENT de la tabla `bodyzone`
--
ALTER TABLE `bodyzone`
  MODIFY `body_zone_id` int(11) NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=3;

--
-- AUTO_INCREMENT de la tabla `painreport`
--
ALTER TABLE `painreport`
  MODIFY `pain_report_id` int(11) NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=6;

--
-- AUTO_INCREMENT de la tabla `playersession`
--
ALTER TABLE `playersession`
  MODIFY `player_session_id` int(11) NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=83;

--
-- AUTO_INCREMENT de la tabla `playerstatus`
--
ALTER TABLE `playerstatus`
  MODIFY `status_id` int(11) NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=264;

--
-- AUTO_INCREMENT de la tabla `recommendation`
--
ALTER TABLE `recommendation`
  MODIFY `recommendation_id` int(11) NOT NULL AUTO_INCREMENT;

--
-- AUTO_INCREMENT de la tabla `recommendations_semafor`
--
ALTER TABLE `recommendations_semafor`
  MODIFY `id` int(11) NOT NULL AUTO_INCREMENT;

--
-- AUTO_INCREMENT de la tabla `role`
--
ALTER TABLE `role`
  MODIFY `id_role` int(11) NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=4;

--
-- AUTO_INCREMENT de la tabla `status_body_zones`
--
ALTER TABLE `status_body_zones`
  MODIFY `id` int(11) NOT NULL AUTO_INCREMENT;

--
-- AUTO_INCREMENT de la tabla `team`
--
ALTER TABLE `team`
  MODIFY `team_id` int(11) NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=2;

--
-- AUTO_INCREMENT de la tabla `teammembership`
--
ALTER TABLE `teammembership`
  MODIFY `membership_id` int(11) NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=2;

--
-- AUTO_INCREMENT de la tabla `trainingsession`
--
ALTER TABLE `trainingsession`
  MODIFY `session_id` int(11) NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=90;

--
-- AUTO_INCREMENT de la tabla `user`
--
ALTER TABLE `user`
  MODIFY `user_id` int(11) NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=4;

--
-- AUTO_INCREMENT de la tabla `wellness`
--
ALTER TABLE `wellness`
  MODIFY `wellness_id` int(11) NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=84;

--
-- Restricciones para tablas volcadas
--

--
-- Filtros para la tabla `alert`
--
ALTER TABLE `alert`
  ADD CONSTRAINT `alert_ibfk_1` FOREIGN KEY (`user_id`) REFERENCES `user` (`user_id`) ON DELETE CASCADE;

--
-- Filtros para la tabla `painreport`
--
ALTER TABLE `painreport`
  ADD CONSTRAINT `painreport_ibfk_1` FOREIGN KEY (`user_id`) REFERENCES `user` (`user_id`) ON DELETE CASCADE,
  ADD CONSTRAINT `painreport_ibfk_2` FOREIGN KEY (`body_zone_id`) REFERENCES `bodyzone` (`body_zone_id`) ON DELETE CASCADE;

--
-- Filtros para la tabla `playersession`
--
ALTER TABLE `playersession`
  ADD CONSTRAINT `playersession_ibfk_1` FOREIGN KEY (`session_id`) REFERENCES `trainingsession` (`session_id`) ON DELETE CASCADE,
  ADD CONSTRAINT `playersession_ibfk_2` FOREIGN KEY (`user_id`) REFERENCES `user` (`user_id`) ON DELETE CASCADE;

--
-- Filtros para la tabla `playerstatus`
--
ALTER TABLE `playerstatus`
  ADD CONSTRAINT `playerstatus_ibfk_1` FOREIGN KEY (`user_id`) REFERENCES `user` (`user_id`) ON DELETE CASCADE;

--
-- Filtros para la tabla `recommendation`
--
ALTER TABLE `recommendation`
  ADD CONSTRAINT `recommendation_ibfk_1` FOREIGN KEY (`body_zone_id`) REFERENCES `bodyzone` (`body_zone_id`) ON DELETE CASCADE;

--
-- Filtros para la tabla `recommendations_semafor`
--
ALTER TABLE `recommendations_semafor`
  ADD CONSTRAINT `recommendations_semafor_ibfk_1` FOREIGN KEY (`recommendation_id`) REFERENCES `recommendation` (`recommendation_id`) ON DELETE CASCADE;

--
-- Filtros para la tabla `status_body_zones`
--
ALTER TABLE `status_body_zones`
  ADD CONSTRAINT `status_body_zones_ibfk_1` FOREIGN KEY (`status_id`) REFERENCES `playerstatus` (`status_id`) ON DELETE CASCADE,
  ADD CONSTRAINT `status_body_zones_ibfk_2` FOREIGN KEY (`body_zone_id`) REFERENCES `bodyzone` (`body_zone_id`) ON DELETE CASCADE;

--
-- Filtros para la tabla `team`
--
ALTER TABLE `team`
  ADD CONSTRAINT `team_ibfk_1` FOREIGN KEY (`coach_id`) REFERENCES `user` (`user_id`) ON DELETE CASCADE;

--
-- Filtros para la tabla `teammembership`
--
ALTER TABLE `teammembership`
  ADD CONSTRAINT `teammembership_ibfk_1` FOREIGN KEY (`user_id`) REFERENCES `user` (`user_id`) ON DELETE CASCADE,
  ADD CONSTRAINT `teammembership_ibfk_2` FOREIGN KEY (`team_id`) REFERENCES `team` (`team_id`) ON DELETE CASCADE;

--
-- Filtros para la tabla `trainingsession`
--
ALTER TABLE `trainingsession`
  ADD CONSTRAINT `trainingsession_ibfk_1` FOREIGN KEY (`team_id`) REFERENCES `team` (`team_id`) ON DELETE CASCADE,
  ADD CONSTRAINT `trainingsession_ibfk_2` FOREIGN KEY (`created_by`) REFERENCES `user` (`user_id`) ON DELETE SET NULL;

--
-- Filtros para la tabla `user_role`
--
ALTER TABLE `user_role`
  ADD CONSTRAINT `user_role_ibfk_1` FOREIGN KEY (`user_id`) REFERENCES `user` (`user_id`) ON DELETE CASCADE,
  ADD CONSTRAINT `user_role_ibfk_2` FOREIGN KEY (`role_id`) REFERENCES `role` (`id_role`) ON DELETE CASCADE;

--
-- Filtros para la tabla `wellness`
--
ALTER TABLE `wellness`
  ADD CONSTRAINT `wellness_ibfk_1` FOREIGN KEY (`user_id`) REFERENCES `user` (`user_id`) ON DELETE CASCADE;
COMMIT;

/*!40101 SET CHARACTER_SET_CLIENT=@OLD_CHARACTER_SET_CLIENT */;
/*!40101 SET CHARACTER_SET_RESULTS=@OLD_CHARACTER_SET_RESULTS */;
/*!40101 SET COLLATION_CONNECTION=@OLD_COLLATION_CONNECTION */;
