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
) ENGINE=InnoDB AUTO_INCREMENT=47 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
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
(31,5,28,'hi','2026-12-08 14:49:59',0),
(32,13,28,'Hi','2026-12-09 11:46:11',0),
(33,13,28,'hi','2026-12-09 11:47:44',0),
(34,14,25,'Hi','2026-12-09 12:24:29',1),
(35,13,28,'hi','2026-12-09 12:30:11',0),
(36,13,28,'hi','2026-12-09 12:32:53',0),
(37,15,25,'hi bes','2026-12-09 18:36:04',0),
(38,5,28,'test','2026-12-10 04:50:11',0),
(39,5,28,'test','2026-12-10 04:55:00',0),
(40,16,28,'hi','2026-12-10 06:36:31',1),
(41,16,28,'im not interested','2026-12-10 06:36:46',1),
(43,16,28,'?','2026-12-10 06:37:19',1),
(44,16,20,'gege','2026-12-10 06:37:53',1);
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
) ENGINE=InnoDB AUTO_INCREMENT=17 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `chat_thread`
--

LOCK TABLES `chat_thread` WRITE;
/*!40000 ALTER TABLE `chat_thread` DISABLE KEYS */;
INSERT INTO `chat_thread` VALUES
(5,NULL,32,28,'2026-11-30 10:31:23','2026-12-10 12:55:02'),
(13,5,28,36,'2026-12-09 11:45:58',NULL),
(14,NULL,25,28,'2026-12-09 12:24:27',NULL),
(15,20,25,38,'2026-12-09 12:25:11','2026-12-10 02:36:17'),
(16,24,28,20,'2026-12-10 06:36:28','2026-12-10 14:36:34');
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
) ENGINE=InnoDB AUTO_INCREMENT=26 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `listing`
--

LOCK TABLES `listing` WRITE;
/*!40000 ALTER TABLE `listing` DISABLE KEYS */;
INSERT INTO `listing` VALUES
(5,1,36,'FULLY FURNISHED STUDIO UNIT FOR RENT - AVAILABLE FOR MOVE-IN','Lessor','For inquiries and viewing schedules, please send a message.',10000.00,0.00,1,2,0,0,0,'Available',0,'2026-12-09 10:13:34','2026-12-09 10:14:06',2,1,'Furnished'),
(6,4,36,'LOFT UNIT FOR RENT | STA. MESA','Lessor','Along the road • 2-minute walk to jeepney access | Easy commute to schools, work, and other establishments',6000.00,0.00,1,2,0,0,0,'Available',0,'2026-12-09 10:48:19','2026-12-09 10:48:19',2,1,'Furnished'),
(7,1,36,'SHARING ROOM - EPM BLDG A','Sharer','Can move in ASAP',6500.00,0.00,1,2,0,0,0,'Available',0,'2026-12-09 10:51:04','2026-12-09 10:51:04',2,1,'Furnished'),
(8,2,36,'BED SPACE FOR RENT – FEMALE ONLY','Lessor','Limited slots available! Reserve your bed space now and enjoy convenient living just minutes away from PUP Sta. Mesa!',6000.00,0.00,1,1,0,0,0,'Available',0,'2026-12-09 10:53:20','2026-12-09 10:53:20',3,1,'Furnished'),
(9,1,36,'RUSH RUSH RUSH  LF: 2 FEMALE REPLACEMENT','Lessor','( NEAR PUP MAIN) 5 minutes walk lang | TARGET MOVE IN: On or before December 17, 2026',3200.00,0.00,1,1,0,0,1,'Available',0,'2026-12-09 10:56:21','2026-12-09 10:56:21',4,1,'Unfurnished'),
(10,5,37,'Solo Room Unit For Rent','Lessor','SIS METROHOMES PHASE 1 ANONAS\r\n\r\n1 Jeepney ride to FEU/UST/NU/UE/ARELLANO/CEU and review centers',9000.00,0.00,1,2,1,1,1,'Available',0,'2026-12-09 11:01:39','2026-12-09 11:01:39',1,1,'Furnished'),
(11,5,37,'5th Floor Roof Deck','Lessor','Walking distance to PUP Main and CEA. 400m distance / 5min walk. PM for questions or to schedule a viewing',3000.00,0.00,1,1,0,0,0,'Available',0,'2026-12-09 11:03:37','2026-12-09 11:03:37',6,1,'Furnished'),
(12,2,37,'BRAND NEW - FULLY FURNISHED - READY TO MOVE IN UNIT','Lessor','2-3 minutes away from PUP Main Campus. \r\n2 Bedroom Unit.\r\n Ladies Only.',6000.00,0.00,1,2,0,0,0,'Available',0,'2026-12-09 11:05:51','2026-12-09 11:05:51',4,1,'Furnished'),
(13,1,37,'AVAILABLE UNIT: EL PUEBLO MANILA','Lessor','Bring your own gamit such as electric fan, utensils, kitchenware and tableware. Viewing upon schedule',3000.00,500.00,1,2,0,0,0,'Available',0,'2026-12-09 11:08:05','2026-12-09 11:08:05',3,1,'Unfurnished'),
(14,1,37,'STUDIO UNIT FOR RENT','Lessor','Bldg Annex A 6F. To be provided: bed and cabinet after DP',3500.00,0.00,1,2,0,0,1,'Available',0,'2026-12-09 11:10:40','2026-12-09 11:10:40',4,1,'Semi-furnished'),
(15,1,37,'LF 1 FEMALE REPLACEMENT','Sharer','• 3 Bedrooms Unit (2 small room occupied, big room available). \r\n📌Target Move-in: On or before December 20, 2026. \r\nOpen for viewing! DM me for more info!',2834.00,0.00,1,2,0,0,0,'Available',0,'2026-12-09 11:15:31','2026-12-09 11:15:31',6,1,'Furnished'),
(16,3,37,'LOOKING FOR FEMALE TENANTS','Lessor','North Tower | Walking distance to SM Sta Mesa and LRT 2 | Accessible to many commercial establishments | Near PUP, UERM, SAN BEDA, CEU, FEU, EARIST, NU MANILA, UE, TUP, TIP, UST, UP, and many more!',4000.00,0.00,1,2,0,0,1,'Available',0,'2026-12-09 11:17:46','2026-12-09 11:17:46',3,1,'Furnished'),
(17,3,38,'STUDIO UNIT FOR RENT','Lessor','Within commercial area | walking distance SM Sta. Mesa | walking Distance PUP and UERM | PUJ & PUB line going to Araneta Cubao, Ubelt Recto, Ortigas Center, Mandaluyong City and Makati CBD | near Lrt2 Pureza V. Mapa station | one ride to U-belt | near Hospitals, Government Institutions, Malls, Churches',6500.00,0.00,1,1,0,0,0,'Available',0,'2026-12-09 11:22:15','2026-12-09 11:22:15',3,1,'Furnished'),
(18,3,38,'RUSH REPLACEMENT','Lessor','OPEN FOR VIEWING | Location: Covent Garden South Residences, Sta. Mesa, Manila | Move-in: ASAP | Walking distance from PUP Sta. Mesa | Walking distance from LRT V.Mapa',4000.00,0.00,1,2,0,0,1,'Available',0,'2026-12-09 11:23:43','2026-12-09 11:23:43',4,1,'Furnished'),
(19,3,38,'COVENT GARDEN SOUTH TOWER','Lessor','- LOWER BUNK is available\r\n- walking distance to sm sta. mesa, lrt station (v. mapa), mcdo, watsons, puregold, altura market, starbucks, bricks & brew, etc\r\n- near schools: pup (walking distance), u-belt area (one jeep away), uerm, etc.',4500.00,0.00,1,2,0,0,0,'Available',0,'2026-12-09 11:25:33','2026-12-09 11:25:33',4,1,'Furnished'),
(20,6,38,'LF: 1 FEMALE REPLACEMENT','Lessor','• 2 Bedroom • Kitchen Area \r\n• RFID Access | PM me if you\'re interested or have any questions!',2866.00,0.00,1,1,0,0,0,'Available',0,'2026-12-09 11:27:34','2026-12-09 11:27:34',6,1,'Furnished'),
(21,6,38,'Maui Oasis, Building 3','Lessor','Maui Oasis, Building 3 | Move-in: December 21 , 2026 | Studio-type unit | 2 double-deck beds (4 slots total, all bunks available, first come, first served)',4000.00,0.00,1,2,0,0,0,'Available',0,'2026-12-09 11:29:39','2026-12-09 11:29:39',4,1,'Furnished'),
(22,6,38,'LOFT UNIT FOR RENT | STA. MESA','Lessor','• 2br unit (fully furnished) • tatlo lang sa room (all girls) • with balcony | Near PUP, CEA, COC, 7/11, Puregold, Altura, SM, Lrt',5000.00,0.00,1,2,0,0,0,'Available',0,'2026-12-09 11:37:16','2026-12-09 11:37:16',3,1,'Furnished'),
(23,4,20,'APARTMENT NEAR PUP MAIN CAMPUS – STA. MESA, MANILA','Sharer','Walking distance and one jeepney ride to SM City Sta. Mesa — convenient for students!',3667.00,0.00,1,1,0,0,0,'Available',0,'2026-12-09 11:41:18','2026-12-09 11:41:18',3,1,'Furnished'),
(24,5,20,'Solo room good for 2 pax','Lessor','Near CEA. Preferably can move on or before December 20',6000.00,0.00,1,2,0,0,0,'Available',0,'2026-12-09 11:42:43','2026-12-10 05:05:57',1,1,'Semi-furnished'),
(25,2,26,'Bangawan','Lessor','',3500.00,0.00,1,1,0,0,0,'Removed',0,'2026-12-09 12:27:27','2026-12-09 14:09:02',1,1,'Semi-furnished');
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
INSERT INTO `listing_inclusion` VALUES
(5,1),
(5,2),
(5,3),
(5,4),
(5,5),
(5,6),
(6,1),
(6,2),
(6,3),
(6,6),
(7,1),
(7,2),
(7,3),
(7,4),
(7,5),
(7,6),
(8,1),
(8,2),
(8,3),
(8,4),
(8,5),
(8,6),
(8,7),
(9,2),
(9,5),
(11,1),
(11,2),
(11,3),
(11,6),
(11,7),
(12,1),
(12,2),
(12,3),
(12,4),
(12,5),
(12,6),
(12,7),
(13,5),
(14,1),
(14,2),
(14,3),
(14,6),
(15,2),
(15,3),
(15,5),
(15,6),
(15,7),
(16,2),
(16,3),
(16,4),
(16,5),
(16,6),
(16,7),
(17,2),
(17,3),
(17,4),
(17,5),
(17,6),
(17,7),
(18,2),
(18,3),
(18,4),
(18,6),
(18,7),
(19,1),
(19,2),
(19,3),
(19,5),
(19,6),
(20,1),
(20,2),
(20,3),
(20,4),
(20,5),
(20,6),
(20,7),
(21,1),
(21,2),
(21,3),
(21,4),
(21,6),
(21,7),
(22,1),
(22,2),
(22,3),
(22,4),
(22,5),
(22,6),
(23,1),
(23,2),
(23,3),
(23,7),
(24,1),
(24,2),
(24,3),
(24,4),
(24,7),
(25,2),
(25,3),
(25,4);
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
) ENGINE=InnoDB AUTO_INCREMENT=99 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `listing_photo`
--

LOCK TABLES `listing_photo` WRITE;
/*!40000 ALTER TABLE `listing_photo` DISABLE KEYS */;
INSERT INTO `listing_photo` VALUES
(5,5,'listings/92c8e54990565a4dfb44da10.jpg',1),
(6,5,'listings/59ed994df8c49c868980c58a.jpg',0),
(7,5,'listings/a82f4ad10ae71339cd4a246a.jpg',0),
(8,5,'listings/ed90a10968094e1cc3352858.jpg',0),
(9,6,'listings/2d41c658dbca981e059b39df.jpg',1),
(10,6,'listings/c64d7ccc21e36686521b9cb4.jpg',0),
(11,6,'listings/90cb0696fadbc56ddfe99b9f.jpg',0),
(12,6,'listings/7a8c2fcccfcb557e31b08ccb.jpg',0),
(13,6,'listings/6f0f8c39e1b7766d5a6036e4.jpg',0),
(14,7,'listings/88efdd8318ad3c97346ba4b4.jpg',1),
(15,7,'listings/642fe98717044efda787bcbc.jpg',0),
(16,7,'listings/edfbfe89d951b4228e563444.jpg',0),
(17,8,'listings/0262667ab453d5eaae20d409.jpg',1),
(18,8,'listings/05b35b24c45a90e2ad8ae15b.jpg',0),
(19,8,'listings/323da142c6efacd4bc4ebd16.jpg',0),
(20,8,'listings/c40a0936acc22fbb51f905c9.jpg',0),
(21,9,'listings/1d3cc92d467db8725acf4233.jpg',1),
(22,9,'listings/fa511b482993852a47ea251f.jpg',0),
(23,9,'listings/8234873987bc58c08e02919d.jpg',0),
(24,9,'listings/44f9c480f231f23eb4e97df0.jpg',0),
(25,9,'listings/c52642b06737643a212f8267.jpg',0),
(26,10,'listings/7ece5130f6eaa2f8d8c7edb5.jpg',1),
(27,10,'listings/d99b95c7cc2fb0ed9bfe49be.jpg',0),
(28,10,'listings/48c86cfd22d488b9036b6148.jpg',0),
(29,10,'listings/cdd698da48e593d57ff6fc1a.jpg',0),
(30,11,'listings/5b8482232a979058eca289db.jpg',1),
(31,11,'listings/01aecb54c764e6376c0d4fb5.jpg',0),
(32,11,'listings/6c1699183e626f9bb07ca59f.jpg',0),
(33,11,'listings/981253df4bff29fa113162e2.png',0),
(34,12,'listings/09bac3ae6feb749b98bdf74a.jpg',1),
(35,12,'listings/2f3555b074b4df93a26f6673.jpg',0),
(36,12,'listings/e1a398c860cdec9d839793a1.jpg',0),
(37,12,'listings/17bc15a469bc8d0cda8e7339.jpg',0),
(38,14,'listings/21a83971d709b9a5b48527de.jpg',1),
(39,14,'listings/d76a96055463865ee21957cb.jpg',0),
(40,14,'listings/9df472313460aae05871f1ba.jpg',0),
(41,14,'listings/ff5ab6e9978fc7457e076920.jpg',0),
(42,13,'listings/22a8454797b54df11f44db44.jpg',1),
(43,13,'listings/a5c0a49e75185ac63bfb6fa1.jpg',0),
(44,13,'listings/31b5728a7edc4e51d0c4f75e.jpg',0),
(45,13,'listings/c4a6a0a9fe42f01028e41f87.jpg',0),
(46,13,'listings/0e990c73247de9309b5069b7.jpg',0),
(47,15,'listings/f55a5dcffded8e939f80a07b.jpg',1),
(48,15,'listings/63f996ae45dcba949c7ae09e.jpg',0),
(49,15,'listings/61bcfcea695e25bda8263bcb.jpg',0),
(50,15,'listings/3312804ae0508d6c88f33b44.jpg',0),
(51,15,'listings/3b956fafd1bb48810429b5de.jpg',0),
(52,16,'listings/51134663c9901c1219d0b7ee.jpg',1),
(53,16,'listings/7fa4541d520953561b2f55ce.jpg',0),
(54,16,'listings/1aff0bff529fcaed02b67cb5.jpg',0),
(55,16,'listings/b8e6dbf2e2c00d66157a89fb.jpg',0),
(56,16,'listings/983ff270ff1233853fe374e8.jpg',0),
(57,16,'listings/6ef9d3b2fa841ef5a36fb84d.jpg',0),
(58,16,'listings/99d6876602f44ab9e44324f6.jpg',0),
(59,17,'listings/bfe3eaaae3683a20ee37ccdd.jpg',1),
(60,17,'listings/4c9245ef2985913f6f1a2c39.jpg',0),
(61,17,'listings/b767191f020a30d0c2bd4729.jpg',0),
(62,17,'listings/de4512bc62d2bde37e26d987.jpg',0),
(63,17,'listings/1f3693d7b704f1b3fc63a4d6.jpg',0),
(64,17,'listings/027b33a600701cb5a0d1c859.jpg',0),
(65,17,'listings/775c71140b24cb7ce9a82873.jpg',0),
(66,18,'listings/016d2881c90f3a4731586bfc.jpg',1),
(67,18,'listings/2dcbeaf6945dff4f94bf45ed.jpg',0),
(68,18,'listings/ceb0333a04ed2b99610aba8a.jpg',0),
(69,19,'listings/c50ec7f36a4352a212204ac9.jpg',1),
(70,19,'listings/9448f4fbe2bcc39d444de360.jpg',0),
(71,19,'listings/6eb3646e38b7d70a886daa02.jpg',0),
(72,19,'listings/7488bf6290db054765f9fb20.jpg',0),
(73,19,'listings/e6d6226cc4b08e439fbfd87e.jpg',0),
(74,20,'listings/a78b0db91d8a3e6eb8cf569b.jpg',1),
(75,20,'listings/175c5964195ffb8c8251905a.jpg',0),
(76,20,'listings/5d79a08c95549798433f8538.jpg',0),
(77,20,'listings/418a89da16d81c4faece6f58.jpg',0),
(78,20,'listings/c2441478cd82cb6bea8130be.jpg',0),
(79,21,'listings/bee1718b9365b4631e72e55e.jpg',1),
(80,21,'listings/5de7b9aa1e03b2a92fefb459.jpg',0),
(81,21,'listings/8f5de15650fefa59c92405ae.jpg',0),
(82,21,'listings/1c324724f538e115c22098d7.jpg',0),
(83,21,'listings/8e8a5ac89483d46dc154afce.jpg',0),
(84,22,'listings/706aada7df739338195196ca.jpg',1),
(85,22,'listings/433976186995ac3d2270c7d1.jpg',0),
(86,22,'listings/79ea307071d48e307fadc40d.jpg',0),
(87,22,'listings/c1d8de3177a10c2e0de79016.jpg',0),
(88,23,'listings/311070239886299a4a59f776.jpg',1),
(89,23,'listings/87a731554ce9da1fd257c633.jpg',0),
(90,23,'listings/ea3973a8c8cf6584fb7eeaba.jpg',0),
(91,23,'listings/39cdc6f6d0ca180edf3b2c2b.png',0),
(92,24,'listings/aeb899661e1538962d8351cc.jpg',1),
(93,24,'listings/bbcdc5e262895100fbe9d128.jpg',0),
(94,24,'listings/a73fb77f0acb941c854e7003.jpg',0),
(95,24,'listings/030775370b07b8542b111d29.jpg',0),
(96,24,'listings/ff0128d530826ec2a5d7c371.jpg',0),
(97,24,'listings/0de2d1b5fb03892b2dedb7b5.jpg',0),
(98,25,'listings/b7f129fa52c315e983682978.jpg',1);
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
INSERT INTO `listing_rule` VALUES
(5,1,NULL),
(5,3,NULL),
(5,5,NULL),
(7,3,NULL),
(7,5,NULL),
(8,3,NULL),
(8,5,NULL),
(9,1,NULL),
(9,3,NULL),
(9,5,NULL),
(11,3,NULL),
(11,5,NULL),
(12,3,NULL),
(12,5,NULL),
(13,3,NULL),
(13,5,NULL),
(14,3,NULL),
(14,5,NULL),
(15,3,NULL),
(15,5,NULL),
(16,3,NULL),
(16,5,NULL),
(17,3,NULL),
(17,5,NULL),
(18,3,NULL),
(18,5,NULL),
(19,3,NULL),
(19,5,NULL),
(20,3,NULL),
(20,5,NULL),
(21,3,NULL),
(21,5,NULL),
(22,3,NULL),
(22,5,NULL),
(23,3,NULL),
(23,5,NULL);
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
) ENGINE=InnoDB AUTO_INCREMENT=7 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `property`
--

LOCK TABLES `property` WRITE;
/*!40000 ALTER TABLE `property` DISABLE KEYS */;
INSERT INTO `property` VALUES
(1,2,'El Pueblo Condominium','Anonas St., Sta. Mesa, Manila'),
(2,2,'Futura Centro','Anonas St., Sta. Mesa, Manila'),
(3,2,'Covent Garden','Santol St., Sta. Mesa, Manila'),
(4,1,'Teresa Street','Sta. Mesa, Manila'),
(5,1,'Anonas Street','Sta. Mesa, Manila'),
(6,2,'Maui Oasis','Anonas St., Sta. Mesa, Manila');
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
(1,28,'coffee-fueled',2000.00,4000.00,'Any','bbm, dds, pinklawan',1),
(2,25,'night-owl',2500.00,4500.00,'Any','BSIT 3-1N, CCIS',1),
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
) ENGINE=InnoDB AUTO_INCREMENT=40 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `user`
--

LOCK TABLES `user` WRITE;
/*!40000 ALTER TABLE `user` DISABLE KEYS */;
INSERT INTO `user` VALUES
(19,3,'admin','admin@hivepup.ph','$2y$12$lBzOm6vP.f8Mde3jsK6GCudqr.WCDjnhIke6u7PPT8RsA9Wg.VOhC','Hive','Admin','09000000000','Non-binary/Other',NULL,NULL,1,'Active',NULL,NULL,'2026-11-24 05:59:53','2026-12-10 14:28:41'),
(20,2,'jedel','jennifer123@gmail.com','$2y$12$80wQSLFPlbqyqRAeJvFvS.iPRN3B5qFGQoQhTa/srHeNhDPSKF1Cq','Jennifer','Cruz','09112233445','Non-binary/Other','PUP Student ID','uploads/id_6b05283e862199.98792346.png',1,'Active',NULL,NULL,'2026-11-24 06:01:34','2026-12-10 14:35:50'),
(25,1,'test1','test1@gmail.com','$2y$12$aHcC5coJpXV8QPVbk5F3Oe07ZfIrw2Akk24gv6v2Csnd5EetF1Tra','test','1','','Female','PUP Certificate of Registration (COR)','uploads/ids/cor_6b05848213fa1.png',1,'Active',NULL,NULL,'2026-11-24 12:20:38','2026-12-10 02:40:09'),
(26,2,'test2','test2@gmail.com','$2y$12$9j.NfTaKcFhFsbIKqcHrQeLwIPsc7X/ggWoIc9X6bH3GH80duKV9C','test','2','09123456781','Female','National ID','uploads/ids/id_6b05850f85ff6.png',1,'Active',NULL,NULL,'2026-11-24 12:37:35','2026-12-10 14:30:21'),
(28,1,'jedel12','jedelcruz12@gmail.com','$2y$12$7ZaxljsvkiRiEfoXTHmoo.g2CAtqV.kS9lsXRNY1xUzmCbxZZgX9W','Jenn','Reyes','097627934403','Non-binary/Other','PUP Certificate of Registration (COR)','ids/761e79a07d5f313b6dde4ead.png',1,'Active',NULL,NULL,'2026-11-29 19:12:14','2026-12-10 14:38:53'),
(31,2,'keepertester','sol.tuscan@gmail.com','$2y$12$cOi8g/ogYtReoU1IaqyyHeLKyydit4.AU6XMbr6pB/tmuCsaS2xmO','keeper','tester','09123456781','Female','Driver License','ids/f54269408df02ba82371612a.png',1,'Active',NULL,NULL,'2026-11-29 19:18:33','2026-12-07 23:55:13'),
(32,1,'FTH2123','fffaithr.73@gmail.com','$2y$12$mjKUgE/c6mX.oFyU7BLqnOdiVLNI9uhHs/1MSuuZTOm0YDw44DwkO','Kierstien','Faith Reyes','09154274315','Female','PUP Certificate of Registration (COR)','ids/09eb80b96b675bf4ec781e0a.png',1,'Active',NULL,NULL,'2026-11-30 10:29:51','2026-11-30 20:35:43'),
(36,2,'Niki','jennifercruz.dc@gmail.com','$2y$12$HW/FIB1t/pk/A4OUyXlhvO7pdf5dTO5aaMxtwaDab9eGUYLTr7hqG','Niki','Batumbakal','+639315465513','Female','National ID','ids/ad9538dc93d09037ce4673cf.png',1,'Active','2026-12-09 18:06:29','v1.0','2026-12-09 10:06:29','2026-12-09 18:44:31'),
(37,2,'Olivia','test4@gmail.com','$2y$12$ozIUmjqda410T8l72X.qTOrKQeJWoZ0qPtpqNErzC4WezsCZAvCvi','Olivia Rodrigo','Duterte','+639175365263','Female','UMID','ids/dc7f2c5fee060c426a1ff86e.png',1,'Active','2026-12-09 18:07:50','v1.0','2026-12-09 10:07:50','2026-12-09 19:19:32'),
(38,2,'Ari','test5@gmail.com','$2y$12$C8w7GS4FhKpXP5aRoFRbuu3iw9.4tnOFMs3UyrJwFySPq3bNg8ZYi','Ariana','Grande','+639325641545','Non-binary/Other','Voter\'s ID','ids/e5b840e1579fdaa33b5bb09f.png',1,'Active','2026-12-09 18:08:54','v1.0','2026-12-09 10:08:54','2026-12-09 19:38:19'),
(39,1,'jeymieow','gerolaojaime@gmail.com','$2y$12$0uQkL1MaFjq4djy29F6gsOwfBWfMAV0xcS7hsSI7ijBxzi2.qLwwa','Jaime','Gerolao','+639910872690','Non-binary/Other','PUP COR / Student ID','ids/2d1a31909a32736dde45e7fc.jpg',0,'Active','2026-12-10 02:12:34','v1.0','2026-12-09 18:12:34','2026-12-10 02:13:34');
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

-- Dump completed on 2026-12-10 15:07:01
