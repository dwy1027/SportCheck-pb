-- Demo data with fictional accounts only.
-- Password for every demo user: DemoPass1!

USE sportcheck_db;

INSERT INTO `user` (`user_id`, `name`, `email`, `password_hash`, `api_token`, `profile_image`) VALUES
(1, 'Demo Player', 'player@example.com', '$2y$10$4eZa5t7bvYqIYAENwfxGEu9e1B8Qvec7Iv9djDT3vodQR0vbHSqkO', NULL, 'default_avatar.png'),
(2, 'Demo Coach', 'coach@example.com', '$2y$10$4eZa5t7bvYqIYAENwfxGEu9e1B8Qvec7Iv9djDT3vodQR0vbHSqkO', NULL, 'default_avatar.png'),
(3, 'Demo Dual Role', 'dual@example.com', '$2y$10$4eZa5t7bvYqIYAENwfxGEu9e1B8Qvec7Iv9djDT3vodQR0vbHSqkO', NULL, 'default_avatar.png');

INSERT INTO `user_role` (`user_id`, `role_id`) VALUES
(1, 1),
(2, 2),
(3, 1),
(3, 2);

INSERT INTO `team` (`team_id`, `name`, `access_code`, `coach_id`) VALUES
(1, 'Demo FC', 'DEMO01', 2);

INSERT INTO `teammembership` (`membership_id`, `user_id`, `team_id`) VALUES
(1, 1, 1);
