/*M!999999\- enable the sandbox mode */ 
-- MariaDB dump 10.19  Distrib 10.11.16-MariaDB, for Win64 (AMD64)
--
-- Host: localhost    Database: hive_pup_db
-- ------------------------------------------------------
-- Server version	10.11.16-MariaDB

/*!40101 SET @OLD_CHARACTER_SET_CLIENT=@@CHARACTER_SET_CLIENT */;
/*!40101 SET @OLD_CHARACTER_SET_RESULTS=@@CHARACTER_SET_RESULTS */;
/*!40101 SET @OLD_COLLATION_CONNECTION=@@COLLATION_CONNECTION */;
/*!40101 SET NAMES utf8mb4 */;
/*!40103 SET @OLD_TIME_ZONE=@@TIME_ZONE */;
/*!40103 SET TIME_ZONE='+00:00' */;
/*!40014 SET @OLD_UNIQUE_CHECKS=@@UNIQUE_CHECKS, UNIQUE_CHECKS=0 */;
/*!40014 SET @OLD_FOREIGN_KEY_CHECKS=@@FOREIGN_KEY_CHECKS, FOREIGN_KEY_CHECKS=0 */;
/*!40101 SET @OLD_SQL_MODE=@@SQL_MODE, SQL_MODE='NO_AUTO_VALUE_ON_ZERO' */;
/*!40111 SET @OLD_SQL_NOTES=@@SQL_NOTES, SQL_NOTES=0 */;

--
-- Current Database: `hive_pup_db`
--

CREATE DATABASE /*!32312 IF NOT EXISTS*/ `hive_pup_db` /*!40100 DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_general_ci */;

USE `hive_pup_db`;

--
-- Table structure for table `chat_message`
--

DROP TABLE IF EXISTS `chat_message`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!40101 SET character_set_client = utf8mb4 */;
CREATE TABLE `chat_message` (
  `message_id` int(11) NOT NULL AUTO_INCREMENT,
  `thread_id` int(11) NOT NULL,
  `sender_id` int(11) NOT NULL,
  `message_text` text NOT NULL,
  `sent_at` timestamp NULL DEFAULT current_timestamp(),
  `is_read` tinyint(1) DEFAULT 0,
  PRIMARY KEY (`message_id`),
  KEY `thread_id` (`thread_id`),
  KEY `sender_id` (`sender_id`),
  CONSTRAINT `chat_message_ibfk_1` FOREIGN KEY (`thread_id`) REFERENCES `chat_thread` (`thread_id`) ON DELETE CASCADE,
  CONSTRAINT `chat_message_ibfk_2` FOREIGN KEY (`sender_id`) REFERENCES `user` (`user_id`)
) ENGINE=InnoDB AUTO_INCREMENT=32 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `chat_message`
--

LOCK TABLES `chat_message` WRITE;
/*!40000 ALTER TABLE `chat_message` DISABLE KEYS */;
INSERT INTO `chat_message` VALUES
(4,5,32,'hello! are u still looking for a roommate?','2026-11-30 10:32:39',1),
(5,5,28,'no','2026-11-30 10:33:00',1),
(6,5,32,'edi wag pakyu','2026-11-30 10:33:13',1),
(7,5,28,'shoo','2026-11-30 10:33:14',1),
(8,5,28,'tangina mo','2026-11-30 10:33:19',1),
(9,5,32,'di ka lab ng mama mo','2026-11-30 10:33:31',1),
(10,5,32,'loe','2026-11-30 12:04:30',1),
(11,5,28,'hello','2026-11-30 12:04:56',1),
(12,5,28,'loe','2026-11-30 12:05:15',1),
(13,5,28,'tite','2026-11-30 12:06:19',1),
(14,5,28,'loe','2026-11-30 12:16:21',1),
(15,5,28,'loe','2026-11-30 12:16:36',1),
(16,5,32,'di ka lab','2026-11-30 12:16:47',1),
(17,5,32,'ng mama mo','2026-11-30 12:16:51',1),
(18,5,32,'mamamo','2026-11-30 12:17:04',1),
(19,5,32,'loe','2026-11-30 12:31:28',1),
(20,5,32,'yo','2026-11-30 12:32:42',1),
(29,5,28,'hi','2026-12-08 13:20:29',0),
(30,5,28,'hi','2026-12-08 13:57:28',0),
(31,5,28,'hi','2026-12-08 14:49:59',0);
/*!40000 ALTER TABLE `chat_message` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `chat_thread`
--

DROP TABLE IF EXISTS `chat_thread`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!40101 SET character_set_client = utf8mb4 */;
CREATE TABLE `chat_thread` (
  `thread_id` int(11) NOT NULL AUTO_INCREMENT,
  `listing_id` int(11) DEFAULT NULL,
  `seeker_id` int(11) NOT NULL,
  `keeper_id` int(11) NOT NULL,
  `created_at` timestamp NULL DEFAULT current_timestamp(),
  `last_notified_at` datetime DEFAULT NULL,
  PRIMARY KEY (`thread_id`),
  UNIQUE KEY `uq_thread` (`listing_id`,`seeker_id`,`keeper_id`),
  KEY `seeker_id` (`seeker_id`),
  KEY `keeper_id` (`keeper_id`),
  CONSTRAINT `chat_thread_ibfk_1` FOREIGN KEY (`listing_id`) REFERENCES `listing` (`listing_id`) ON DELETE CASCADE,
  CONSTRAINT `chat_thread_ibfk_2` FOREIGN KEY (`seeker_id`) REFERENCES `user` (`user_id`),
  CONSTRAINT `chat_thread_ibfk_3` FOREIGN KEY (`keeper_id`) REFERENCES `user` (`user_id`)
) ENGINE=InnoDB AUTO_INCREMENT=13 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `chat_thread`
--

LOCK TABLES `chat_thread` WRITE;
/*!40000 ALTER TABLE `chat_thread` DISABLE KEYS */;
INSERT INTO `chat_thread` VALUES
(5,NULL,32,28,'2026-11-30 10:31:23','2026-12-08 22:50:02');
/*!40000 ALTER TABLE `chat_thread` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `house_rule`
--

DROP TABLE IF EXISTS `house_rule`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!40101 SET character_set_client = utf8mb4 */;
CREATE TABLE `house_rule` (
  `rule_id` int(11) NOT NULL AUTO_INCREMENT,
  `rule_name` varchar(100) NOT NULL,
  PRIMARY KEY (`rule_id`),
  UNIQUE KEY `rule_name` (`rule_name`)
) ENGINE=InnoDB AUTO_INCREMENT=6 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `house_rule`
--

LOCK TABLES `house_rule` WRITE;
/*!40000 ALTER TABLE `house_rule` DISABLE KEYS */;
INSERT INTO `house_rule` VALUES
(5,'Cooking allowed'),
(1,'Pets allowed'),
(3,'Visitors allowed');
/*!40000 ALTER TABLE `house_rule` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `housing_type`
--

DROP TABLE IF EXISTS `housing_type`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!40101 SET character_set_client = utf8mb4 */;
CREATE TABLE `housing_type` (
  `type_id` int(11) NOT NULL AUTO_INCREMENT,
  `housing_name` varchar(50) NOT NULL,
  PRIMARY KEY (`type_id`)
) ENGINE=InnoDB AUTO_INCREMENT=3 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `housing_type`
--

LOCK TABLES `housing_type` WRITE;
/*!40000 ALTER TABLE `housing_type` DISABLE KEYS */;
INSERT INTO `housing_type` VALUES
(1,'Apartment'),
(2,'Condominium');
/*!40000 ALTER TABLE `housing_type` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `inclusion`
--

DROP TABLE IF EXISTS `inclusion`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!40101 SET character_set_client = utf8mb4 */;
CREATE TABLE `inclusion` (
  `inclusion_id` int(11) NOT NULL AUTO_INCREMENT,
  `inclusion_name` varchar(100) NOT NULL,
  PRIMARY KEY (`inclusion_id`),
  UNIQUE KEY `amenity_name` (`inclusion_name`)
) ENGINE=InnoDB AUTO_INCREMENT=8 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `inclusion`
--

LOCK TABLES `inclusion` WRITE;
/*!40000 ALTER TABLE `inclusion` DISABLE KEYS */;
INSERT INTO `inclusion` VALUES
(4,'Aircon'),
(1,'Bed'),
(3,'Electric Fan'),
(6,'Induction Cooker'),
(2,'Refrigerator'),
(7,'Study Table'),
(5,'Water Heater');
/*!40000 ALTER TABLE `inclusion` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `listing`
--

DROP TABLE IF EXISTS `listing`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!40101 SET character_set_client = utf8mb4 */;
CREATE TABLE `listing` (
  `listing_id` int(11) NOT NULL AUTO_INCREMENT,
  `property_id` int(11) NOT NULL,
  `keeper_id` int(11) NOT NULL,
  `title` varchar(150) NOT NULL,
  `purpose` enum('Lessor','Sharer') NOT NULL,
  `description` text DEFAULT NULL,
  `monthly_rent` decimal(10,2) NOT NULL,
  `assoc_dues` decimal(10,2) DEFAULT 0.00,
  `advance_months` int(11) DEFAULT 1,
  `deposit_months` int(11) DEFAULT 1,
  `water_included` tinyint(1) DEFAULT 0,
  `electricity_included` tinyint(1) DEFAULT 0,
  `wifi_included` tinyint(1) DEFAULT 0,
  `status` enum('Available','Occupied','Removed','Taken Down') DEFAULT 'Available',
  `is_featured` tinyint(1) NOT NULL DEFAULT 0,
  `created_at` timestamp NULL DEFAULT current_timestamp(),
  `updated_at` timestamp NULL DEFAULT current_timestamp() ON UPDATE current_timestamp(),
  `no_tenant` int(11) DEFAULT NULL,
  `is_long_term` tinyint(1) DEFAULT NULL,
  `furnish` enum('Unfurnished','Semi-furnished','Furnished') DEFAULT NULL,
  PRIMARY KEY (`listing_id`),
  KEY `property_id` (`property_id`),
  KEY `keeper_id` (`keeper_id`),
  KEY `idx_listing_search` (`status`,`monthly_rent`,`property_id`),
  CONSTRAINT `listing_ibfk_1` FOREIGN KEY (`property_id`) REFERENCES `property` (`property_id`),
  CONSTRAINT `listing_ibfk_2` FOREIGN KEY (`keeper_id`) REFERENCES `user` (`user_id`),
  CONSTRAINT `no_tenant` CHECK (`no_tenant` between 0 and 20)
) ENGINE=InnoDB AUTO_INCREMENT=5 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `listing`
--

LOCK TABLES `listing` WRITE;
/*!40000 ALTER TABLE `listing` DISABLE KEYS */;
/*!40000 ALTER TABLE `listing` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `listing_inclusion`
--

DROP TABLE IF EXISTS `listing_inclusion`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!40101 SET character_set_client = utf8mb4 */;
CREATE TABLE `listing_inclusion` (
  `listing_id` int(11) NOT NULL,
  `inclusion_id` int(11) NOT NULL,
  PRIMARY KEY (`listing_id`,`inclusion_id`),
  KEY `amenity_id` (`inclusion_id`),
  CONSTRAINT `listing_inclusion_ibfk_1` FOREIGN KEY (`listing_id`) REFERENCES `listing` (`listing_id`) ON DELETE CASCADE,
  CONSTRAINT `listing_inclusion_ibfk_2` FOREIGN KEY (`inclusion_id`) REFERENCES `inclusion` (`inclusion_id`) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `listing_inclusion`
--

LOCK TABLES `listing_inclusion` WRITE;
/*!40000 ALTER TABLE `listing_inclusion` DISABLE KEYS */;
/*!40000 ALTER TABLE `listing_inclusion` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `listing_photo`
--

DROP TABLE IF EXISTS `listing_photo`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!40101 SET character_set_client = utf8mb4 */;
CREATE TABLE `listing_photo` (
  `photo_id` int(11) NOT NULL AUTO_INCREMENT,
  `listing_id` int(11) NOT NULL,
  `image_url` varchar(255) NOT NULL,
  `is_primary` tinyint(1) DEFAULT 0,
  PRIMARY KEY (`photo_id`),
  KEY `listing_id` (`listing_id`),
  CONSTRAINT `listing_photo_ibfk_1` FOREIGN KEY (`listing_id`) REFERENCES `listing` (`listing_id`) ON DELETE CASCADE
) ENGINE=InnoDB AUTO_INCREMENT=5 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `listing_photo`
--

LOCK TABLES `listing_photo` WRITE;
/*!40000 ALTER TABLE `listing_photo` DISABLE KEYS */;
/*!40000 ALTER TABLE `listing_photo` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `listing_rule`
--

DROP TABLE IF EXISTS `listing_rule`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!40101 SET character_set_client = utf8mb4 */;
CREATE TABLE `listing_rule` (
  `listing_id` int(11) NOT NULL,
  `rule_id` int(11) NOT NULL,
  `rule_value` varchar(100) DEFAULT NULL,
  PRIMARY KEY (`listing_id`,`rule_id`),
  KEY `rule_id` (`rule_id`),
  CONSTRAINT `listing_rule_ibfk_1` FOREIGN KEY (`listing_id`) REFERENCES `listing` (`listing_id`) ON DELETE CASCADE,
  CONSTRAINT `listing_rule_ibfk_2` FOREIGN KEY (`rule_id`) REFERENCES `house_rule` (`rule_id`) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `listing_rule`
--

LOCK TABLES `listing_rule` WRITE;
/*!40000 ALTER TABLE `listing_rule` DISABLE KEYS */;
/*!40000 ALTER TABLE `listing_rule` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `password_resets`
--

DROP TABLE IF EXISTS `password_resets`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!40101 SET character_set_client = utf8mb4 */;
CREATE TABLE `password_resets` (
  `user_id` int(11) NOT NULL,
  `otp_hash` varchar(64) DEFAULT NULL,
  `otp_expires_at` datetime DEFAULT NULL,
  `attempts` int(11) NOT NULL DEFAULT 0,
  `reset_token_hash` varchar(64) DEFAULT NULL,
  `reset_token_expires_at` datetime DEFAULT NULL,
  `updated_at` datetime NOT NULL DEFAULT current_timestamp() ON UPDATE current_timestamp(),
  PRIMARY KEY (`user_id`),
  CONSTRAINT `fk_password_resets_user` FOREIGN KEY (`user_id`) REFERENCES `user` (`user_id`) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `password_resets`
--

LOCK TABLES `password_resets` WRITE;
/*!40000 ALTER TABLE `password_resets` DISABLE KEYS */;
INSERT INTO `password_resets` VALUES
(32,'0dbabdaa6c8cb2e800cf6fea689ca6687eafb1e92d9ba4b8c6c1c4e60a331f0c','2026-12-09 14:39:46',0,NULL,NULL,'2026-12-09 14:29:46');
/*!40000 ALTER TABLE `password_resets` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `property`
--

DROP TABLE IF EXISTS `property`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!40101 SET character_set_client = utf8mb4 */;
CREATE TABLE `property` (
  `property_id` int(11) NOT NULL AUTO_INCREMENT,
  `type_id` int(11) NOT NULL,
  `name` enum('El Pueblo Condominium','Futura Centro','Silk Residences','Covent Garden','Maui Oasis','Anonas Street','Teresa Street') NOT NULL,
  `address` text NOT NULL,
  PRIMARY KEY (`property_id`),
  KEY `type_id` (`type_id`),
  CONSTRAINT `property_ibfk_1` FOREIGN KEY (`type_id`) REFERENCES `housing_type` (`type_id`)
) ENGINE=InnoDB AUTO_INCREMENT=4 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `property`
--

LOCK TABLES `property` WRITE;
/*!40000 ALTER TABLE `property` DISABLE KEYS */;
INSERT INTO `property` VALUES
(1,2,'El Pueblo Condominium','Anonas St., Sta. Mesa, Manila'),
(2,2,'Futura Centro','Anonas St., Sta. Mesa, Manila'),
(3,2,'Covent Garden','Santol St., Sta. Mesa, Manila');
/*!40000 ALTER TABLE `property` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `report`
--

DROP TABLE IF EXISTS `report`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!40101 SET character_set_client = utf8mb4 */;
CREATE TABLE `report` (
  `report_id` int(11) NOT NULL AUTO_INCREMENT,
  `listing_id` int(11) NOT NULL,
  `reporter_id` int(11) NOT NULL,
  `reason` text NOT NULL,
  `status` enum('Pending','Confirmed Fraud','Dismissed') NOT NULL DEFAULT 'Pending',
  `reviewed_by` int(11) DEFAULT NULL,
  `reviewed_at` datetime DEFAULT NULL,
  `resolution_notes` text DEFAULT NULL,
  `created_at` timestamp NULL DEFAULT current_timestamp(),
  PRIMARY KEY (`report_id`),
  UNIQUE KEY `uq_report` (`listing_id`,`reporter_id`),
  KEY `reporter_id` (`reporter_id`),
  KEY `reviewed_by` (`reviewed_by`),
  CONSTRAINT `report_ibfk_1` FOREIGN KEY (`listing_id`) REFERENCES `listing` (`listing_id`) ON DELETE CASCADE,
  CONSTRAINT `report_ibfk_2` FOREIGN KEY (`reporter_id`) REFERENCES `user` (`user_id`),
  CONSTRAINT `report_ibfk_3` FOREIGN KEY (`reviewed_by`) REFERENCES `user` (`user_id`)
) ENGINE=InnoDB AUTO_INCREMENT=2 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `report`
--

LOCK TABLES `report` WRITE;
/*!40000 ALTER TABLE `report` DISABLE KEYS */;
/*!40000 ALTER TABLE `report` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `review`
--

DROP TABLE IF EXISTS `review`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!40101 SET character_set_client = utf8mb4 */;
CREATE TABLE `review` (
  `review_id` int(11) NOT NULL AUTO_INCREMENT,
  `listing_id` int(11) NOT NULL,
  `reviewer_id` int(11) NOT NULL,
  `rating` int(11) NOT NULL,
  `comment` text DEFAULT NULL,
  `proof_document_url` varchar(255) DEFAULT NULL,
  `is_verified_tenant` tinyint(1) DEFAULT 0,
  `verification_status` enum('Pending','Verified','Unverified') NOT NULL DEFAULT 'Pending',
  `tenant_status` enum('Current','Past','None') NOT NULL DEFAULT 'None',
  `created_at` timestamp NULL DEFAULT current_timestamp(),
  PRIMARY KEY (`review_id`),
  UNIQUE KEY `uq_review` (`listing_id`,`reviewer_id`),
  KEY `reviewer_id` (`reviewer_id`),
  CONSTRAINT `review_ibfk_1` FOREIGN KEY (`listing_id`) REFERENCES `listing` (`listing_id`) ON DELETE CASCADE,
  CONSTRAINT `review_ibfk_2` FOREIGN KEY (`reviewer_id`) REFERENCES `user` (`user_id`),
  CONSTRAINT `review_chk_1` CHECK (`rating` between 1 and 5)
) ENGINE=InnoDB AUTO_INCREMENT=2 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `review`
--

LOCK TABLES `review` WRITE;
/*!40000 ALTER TABLE `review` DISABLE KEYS */;
/*!40000 ALTER TABLE `review` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `roommate_profile`
--

DROP TABLE IF EXISTS `roommate_profile`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!40101 SET character_set_client = utf8mb4 */;
CREATE TABLE `roommate_profile` (
  `profile_id` int(11) NOT NULL AUTO_INCREMENT,
  `user_id` int(11) NOT NULL,
  `avatar_id` varchar(40) NOT NULL DEFAULT 'bee_classic',
  `budget_min` decimal(10,2) DEFAULT NULL,
  `budget_max` decimal(10,2) DEFAULT NULL,
  `preferred_sex` enum('Male','Female','Non-binary/Other','Any') DEFAULT 'Any',
  `bio` text DEFAULT NULL,
  `is_active` tinyint(1) DEFAULT 1,
  PRIMARY KEY (`profile_id`),
  UNIQUE KEY `user_id` (`user_id`),
  CONSTRAINT `roommate_profile_ibfk_1` FOREIGN KEY (`user_id`) REFERENCES `user` (`user_id`) ON DELETE CASCADE
) ENGINE=InnoDB AUTO_INCREMENT=8 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `roommate_profile`
--

LOCK TABLES `roommate_profile` WRITE;
/*!40000 ALTER TABLE `roommate_profile` DISABLE KEYS */;
INSERT INTO `roommate_profile` VALUES
(1,28,'night-owl',2000.00,4000.00,'Any','<script>alert(\'XSS\')</script><img src=x onerror=alert(1)>',1),
(2,25,'early_bird',2500.00,4500.00,'Any','BSIT 3-1N, CCIS',1),
(4,32,'chill_cat',2500.00,4500.00,'Female','hello im faith',1),
(6,31,'bee_classic',2500.00,4500.00,'Any','hehe',1);
/*!40000 ALTER TABLE `roommate_profile` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `user`
--

DROP TABLE IF EXISTS `user`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!40101 SET character_set_client = utf8mb4 */;
CREATE TABLE `user` (
  `user_id` int(11) NOT NULL AUTO_INCREMENT,
  `user_code` int(11) NOT NULL,
  `username` varchar(50) NOT NULL,
  `email` varchar(100) NOT NULL,
  `password_hash` varchar(255) NOT NULL,
  `first_name` varchar(50) NOT NULL,
  `last_name` varchar(50) NOT NULL,
  `contact_no` varchar(20) DEFAULT NULL,
  `sex` enum('Male','Female','Non-binary/Other') DEFAULT NULL,
  `id_type` varchar(50) DEFAULT NULL,
  `id_document_url` varchar(255) DEFAULT NULL,
  `is_id_verified` tinyint(1) DEFAULT 0,
  `account_status` enum('Active','Suspended','Banned') NOT NULL DEFAULT 'Active',
  `terms_accepted_at` datetime DEFAULT NULL,
  `terms_version` varchar(20) DEFAULT NULL,
  `created_at` timestamp NULL DEFAULT current_timestamp(),
  `last_active_at` datetime DEFAULT NULL,
  PRIMARY KEY (`user_id`),
  UNIQUE KEY `username` (`username`),
  UNIQUE KEY `email` (`email`),
  KEY `user_code` (`user_code`),
  CONSTRAINT `user_ibfk_1` FOREIGN KEY (`user_code`) REFERENCES `user_type` (`user_code`)
) ENGINE=InnoDB AUTO_INCREMENT=36 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `user`
--

LOCK TABLES `user` WRITE;
/*!40000 ALTER TABLE `user` DISABLE KEYS */;
INSERT INTO `user` VALUES
(19,3,'admin','admin@hivepup.ph','$2y$12$lBzOm6vP.f8Mde3jsK6GCudqr.WCDjnhIke6u7PPT8RsA9Wg.VOhC','Hive','Admin','09000000000','Non-binary/Other',NULL,NULL,1,'Active',NULL,NULL,'2026-11-24 05:59:53','2026-12-09 13:35:13'),
(20,2,'jedel','jennifer123@gmail.com','$2y$12$80wQSLFPlbqyqRAeJvFvS.iPRN3B5qFGQoQhTa/srHeNhDPSKF1Cq','Jennifer','Cruz','09112233445','Non-binary/Other','PUP Student ID','uploads/id_6b05283e862199.98792346.png',1,'Active',NULL,NULL,'2026-11-24 06:01:34','2026-12-09 14:47:17'),
(25,1,'test1','test1@gmail.com','$2y$12$aHcC5coJpXV8QPVbk5F3Oe07ZfIrw2Akk24gv6v2Csnd5EetF1Tra','test','1','','Female','PUP Certificate of Registration (COR)','uploads/ids/cor_6b05848213fa1.png',1,'Active',NULL,NULL,'2026-11-24 12:20:38','2026-12-07 23:56:08'),
(26,2,'test2','test2@gmail.com','$2y$12$9j.NfTaKcFhFsbIKqcHrQeLwIPsc7X/ggWoIc9X6bH3GH80duKV9C','test','2','09123456781','Female','National ID','uploads/ids/id_6b05850f85ff6.png',1,'Active',NULL,NULL,'2026-11-24 12:37:35','2026-11-30 21:31:25'),
(28,1,'jedel12','jedelcruz12@gmail.com','$2y$12$BtwzgN5bYaCvYoHWBUo/VeWvLQBXCXLG3hCxX/8S8nmGn1Rsz1Hl2','Jenn','Cruz','097627934403','Female','PUP Certificate of Registration (COR)','ids/761e79a07d5f313b6dde4ead.png',1,'Active',NULL,NULL,'2026-11-29 19:12:14','2026-12-09 13:40:59'),
(31,2,'keepertester','sol.tuscan@gmail.com','$2y$12$cOi8g/ogYtReoU1IaqyyHeLKyydit4.AU6XMbr6pB/tmuCsaS2xmO','keeper','tester','09123456781','Female','Driver License','ids/f54269408df02ba82371612a.png',1,'Active',NULL,NULL,'2026-11-29 19:18:33','2026-12-07 23:55:13'),
(32,1,'FTH2123','fffaithr.73@gmail.com','$2y$12$mjKUgE/c6mX.oFyU7BLqnOdiVLNI9uhHs/1MSuuZTOm0YDw44DwkO','Kierstien','Faith Reyes','09154274315','Female','PUP Certificate of Registration (COR)','ids/09eb80b96b675bf4ec781e0a.png',1,'Active',NULL,NULL,'2026-11-30 10:29:51','2026-11-30 20:35:43');
/*!40000 ALTER TABLE `user` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `user_type`
--

DROP TABLE IF EXISTS `user_type`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!40101 SET character_set_client = utf8mb4 */;
CREATE TABLE `user_type` (
  `user_code` int(11) NOT NULL AUTO_INCREMENT,
  `user_type` varchar(50) NOT NULL,
  PRIMARY KEY (`user_code`)
) ENGINE=InnoDB AUTO_INCREMENT=4 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `user_type`
--

LOCK TABLES `user_type` WRITE;
/*!40000 ALTER TABLE `user_type` DISABLE KEYS */;
INSERT INTO `user_type` VALUES
(1,'Seeker'),
(2,'Keeper'),
(3,'Admin');
/*!40000 ALTER TABLE `user_type` ENABLE KEYS */;
UNLOCK TABLES;
/*!40103 SET TIME_ZONE=@OLD_TIME_ZONE */;

/*!40101 SET SQL_MODE=@OLD_SQL_MODE */;
/*!40014 SET FOREIGN_KEY_CHECKS=@OLD_FOREIGN_KEY_CHECKS */;
/*!40014 SET UNIQUE_CHECKS=@OLD_UNIQUE_CHECKS */;
/*!40101 SET CHARACTER_SET_CLIENT=@OLD_CHARACTER_SET_CLIENT */;
/*!40101 SET CHARACTER_SET_RESULTS=@OLD_CHARACTER_SET_RESULTS */;
/*!40101 SET COLLATION_CONNECTION=@OLD_COLLATION_CONNECTION */;
/*!40111 SET SQL_NOTES=@OLD_SQL_NOTES */;

-- Dump completed on 2026-12-09 15:17:41
