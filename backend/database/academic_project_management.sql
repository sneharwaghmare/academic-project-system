-- MariaDB dump 10.19  Distrib 10.4.32-MariaDB, for Win64 (AMD64)
--
-- Host: localhost    Database: academic_project_management
-- ------------------------------------------------------
-- Server version	10.4.32-MariaDB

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
-- Current Database: `academic_project_management`
--

CREATE DATABASE /*!32312 IF NOT EXISTS*/ `academic_project_management` /*!40100 DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci */;

USE `academic_project_management`;

--
-- Table structure for table `academic_templates`
--

DROP TABLE IF EXISTS `academic_templates`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!40101 SET character_set_client = utf8 */;
CREATE TABLE `academic_templates` (
  `id` int(11) NOT NULL AUTO_INCREMENT,
  `title` varchar(255) NOT NULL,
  `category` varchar(100) NOT NULL,
  `description` text DEFAULT NULL,
  `docx_storage_path` varchar(500) DEFAULT NULL,
  `pdf_storage_path` varchar(500) DEFAULT NULL,
  `file_size` varchar(50) DEFAULT '1.0 MB',
  `visibility` enum('public','private') DEFAULT 'public',
  `version` varchar(20) DEFAULT '1.0',
  `is_active` tinyint(1) DEFAULT 1,
  `uploaded_at` timestamp NOT NULL DEFAULT current_timestamp(),
  PRIMARY KEY (`id`),
  KEY `idx_template_category` (`category`)
) ENGINE=InnoDB AUTO_INCREMENT=10 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `academic_templates`
--

LOCK TABLES `academic_templates` WRITE;
/*!40000 ALTER TABLE `academic_templates` DISABLE KEYS */;
INSERT INTO `academic_templates` VALUES (1,'Thesis Template','Thesis','Comprehensive graduate and undergraduate thesis format adhering to university formatting standards.','/uploads/templates/Thesis_Template_v1.docx','/uploads/templates/Thesis_Template_v1.pdf','1.8 MB','public','1.0',1,'2026-11-23 12:09:39'),(2,'Project Report Format','Thesis','Standard technical project report template including Chapter 1-6 layouts, appendices, and index.','/uploads/templates/Project_Report_Format.docx','/uploads/templates/Project_Report_Format.pdf','1.4 MB','public','1.0',1,'2026-11-23 12:09:39'),(3,'Certificate Format','Thesis','Official college department and guide approval certificate layout for bound project thesis.','/uploads/templates/Certificate_Format.docx','/uploads/templates/Certificate_Format.pdf','420 KB','public','1.0',1,'2026-11-23 12:09:39'),(4,'Declaration Format','Thesis','Student academic integrity and original work declaration statement format.','/uploads/templates/Declaration_Format.docx','/uploads/templates/Declaration_Format.pdf','310 KB','public','1.0',1,'2026-11-23 12:09:40'),(5,'Acknowledgement Format','Thesis','Standard acknowledgment letter template for guides, department heads, and institution.','/uploads/templates/Acknowledgement_Format.docx','/uploads/templates/Acknowledgement_Format.pdf','350 KB','public','1.0',1,'2026-11-23 12:09:40'),(6,'Research Paper Template','Research Paper','Double-column peer-review research paper template with abstract, methodologies, and results sections.','/uploads/templates/Research_Paper_Template.docx','/uploads/templates/Research_Paper_Template.pdf','950 KB','public','1.0',1,'2026-11-23 12:09:40'),(7,'IEEE-Style Paper Format','Research Paper','Official IEEE standard conference and journal camera-ready manuscript layout with LaTeX/Word guides.','/uploads/templates/IEEE_Paper_Format.docx','/uploads/templates/IEEE_Paper_Format.pdf','1.1 MB','public','1.0',1,'2026-11-23 12:09:40'),(8,'Abstract Format','Research Paper','Concise 250-word structured abstract and keywords format for project submission and review symposiums.','/uploads/templates/Abstract_Format.docx','/uploads/templates/Abstract_Format.pdf','280 KB','public','1.0',1,'2026-11-23 12:09:40'),(9,'Reference Formatting Guide','Research Paper','Guide for IEEE, APA, and Chicago style academic citations, bibliography, and digital object identifiers.',NULL,'/uploads/templates/Reference_Formatting_Guide.pdf','680 KB','public','1.0',1,'2026-11-23 12:09:40');
/*!40000 ALTER TABLE `academic_templates` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `activity_logs`
--

DROP TABLE IF EXISTS `activity_logs`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!40101 SET character_set_client = utf8 */;
CREATE TABLE `activity_logs` (
  `id` int(11) NOT NULL AUTO_INCREMENT,
  `actor_role` enum('manager','student','system') NOT NULL,
  `actor_id` int(11) NOT NULL,
  `project_id` int(11) DEFAULT NULL,
  `action` varchar(100) NOT NULL,
  `previous_value` text DEFAULT NULL,
  `new_value` text DEFAULT NULL,
  `description` text NOT NULL,
  `created_at` timestamp NOT NULL DEFAULT current_timestamp(),
  PRIMARY KEY (`id`),
  KEY `idx_activity_project` (`project_id`),
  KEY `idx_activity_created` (`created_at`)
) ENGINE=InnoDB AUTO_INCREMENT=21 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `activity_logs`
--

LOCK TABLES `activity_logs` WRITE;
/*!40000 ALTER TABLE `activity_logs` DISABLE KEYS */;
INSERT INTO `activity_logs` VALUES (1,'manager',1,2,'PROJECT_APPROVED','Pending','Approved','Project PRJ-1002 approved by Review Board.','2026-11-23 12:09:40'),(2,'manager',1,2,'PAYMENT_VERIFIED','Pending Verification','Verified','Advance payment GÈ¶5,000 verified. Balance: GÈ¶10,000.','2026-11-23 12:09:40'),(3,'student',1,3,'PROJECT_SUBMITTED',NULL,'Pending','Project PRJ-1003 (Autonomous Drone Navigation & Aerial Mapping) submitted for manager approval.','2026-11-23 12:20:01'),(4,'manager',1,3,'STATUS_CHANGE','Pending','Approved','Project PRJ-1003 approved by manager.','2026-11-23 12:20:01'),(5,'student',1,3,'PAYMENT_SUBMITTED',NULL,'GÈ¶6000 (UTR: UTR20261795436401780)','Student submitted payment proof of GÈ¶6,000 with UTR \"UTR20261795436401780\". Status: Pending Verification.','2026-11-23 12:20:02'),(6,'manager',1,3,'PAYMENT_VERIFIED','Pending Verification','Verified','Manager verified payment of GÈ¶6,000 (UTR: UTR20261795436401780). Verified total is now GÈ¶6,000. Remaining balance: GÈ¶12,000.','2026-11-23 12:20:02'),(7,'student',1,NULL,'PASSWORD_RESET',NULL,NULL,'User reset account password via token verification.','2026-11-23 12:20:54'),(8,'student',1,NULL,'PASSWORD_RESET',NULL,NULL,'User reset account password via token verification.','2026-11-23 12:32:40'),(9,'student',1,4,'PROJECT_SUBMITTED',NULL,'Pending','Project PRJ-1004 (Autonomous Drone Navigation & Aerial Mapping) submitted for manager approval.','2026-11-23 12:33:24'),(10,'manager',1,4,'STATUS_CHANGE','Pending','Approved','Project PRJ-1004 approved by manager.','2026-11-23 12:33:24'),(11,'student',1,4,'PAYMENT_SUBMITTED',NULL,'GÈ¶6000 (UTR: UTR20261795437204968)','Student submitted payment proof of GÈ¶6,000 with UTR \"UTR20261795437204968\". Status: Pending Verification.','2026-11-23 12:33:25'),(12,'manager',1,4,'PAYMENT_VERIFIED','Pending Verification','Verified','Manager verified payment of GÈ¶6,000 (UTR: UTR20261795437204968). Verified total is now GÈ¶6,000. Remaining balance: GÈ¶12,000.','2026-11-23 12:33:25'),(13,'manager',1,1,'PAYMENT_ADJUSTMENT',NULL,'Waiver: GÈ¶1000','Manager recorded Waiver of GÈ¶1,000 for project PRJ-1001. Reason: Academic Excellence Review Board Waiver of GÈ¶1,000. Updated remaining balance: GÈ¶14,000.','2026-11-23 13:21:43'),(14,'manager',1,1,'STATUS_CHANGE','Pending','Changes Requested','Modifications requested for project PRJ-1001: Please update system block diagrams and add IEEE references.','2026-11-23 13:21:43'),(15,'student',1,1,'PROJECT_RESUBMITTED','Changes Requested','Pending','Student resubmitted project proposal for manager review.','2026-11-23 13:21:43'),(16,'manager',1,1,'STATUS_CHANGE','Pending','Approved','Project PRJ-1001 approved by manager.','2026-11-23 13:21:43'),(17,'student',1,5,'PROJECT_SUBMITTED',NULL,'Pending','Project PRJ-1005 (Autonomous Drone Navigation & Aerial Mapping) submitted for manager approval.','2026-11-23 13:21:58'),(18,'manager',1,5,'STATUS_CHANGE','Pending','Approved','Project PRJ-1005 approved by manager.','2026-11-23 13:21:58'),(19,'student',1,5,'PAYMENT_SUBMITTED',NULL,'GÈ¶6000 (UTR: UTR20261795440118513)','Student submitted payment proof of GÈ¶6,000 with UTR \"UTR20261795440118513\". Status: Pending Verification.','2026-11-23 13:21:58'),(20,'manager',1,5,'PAYMENT_VERIFIED','Pending Verification','Verified','Manager verified payment of GÈ¶6,000 (UTR: UTR20261795440118513). Verified total: GÈ¶6,000. Balance: GÈ¶12,000.','2026-11-23 13:21:58');
/*!40000 ALTER TABLE `activity_logs` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `document_download_logs`
--

DROP TABLE IF EXISTS `document_download_logs`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!40101 SET character_set_client = utf8 */;
CREATE TABLE `document_download_logs` (
  `id` int(11) NOT NULL AUTO_INCREMENT,
  `document_id` int(11) NOT NULL,
  `student_id` int(11) NOT NULL,
  `downloaded_at` timestamp NOT NULL DEFAULT current_timestamp(),
  PRIMARY KEY (`id`),
  KEY `idx_doclog_doc` (`document_id`),
  KEY `idx_doclog_student` (`student_id`),
  CONSTRAINT `fk_doclog_doc` FOREIGN KEY (`document_id`) REFERENCES `documents` (`id`) ON DELETE CASCADE,
  CONSTRAINT `fk_doclog_student` FOREIGN KEY (`student_id`) REFERENCES `students` (`id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `document_download_logs`
--

LOCK TABLES `document_download_logs` WRITE;
/*!40000 ALTER TABLE `document_download_logs` DISABLE KEYS */;
/*!40000 ALTER TABLE `document_download_logs` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `documents`
--

DROP TABLE IF EXISTS `documents`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!40101 SET character_set_client = utf8 */;
CREATE TABLE `documents` (
  `id` int(11) NOT NULL AUTO_INCREMENT,
  `project_id` int(11) NOT NULL,
  `title` varchar(255) NOT NULL,
  `category` varchar(100) NOT NULL,
  `description` text DEFAULT NULL,
  `storage_path` varchar(500) NOT NULL,
  `file_type` varchar(50) NOT NULL,
  `file_size` varchar(50) NOT NULL,
  `version` varchar(20) DEFAULT '1.0',
  `uploaded_by` int(11) DEFAULT NULL,
  `uploaded_by_student` int(11) DEFAULT NULL,
  `uploaded_at` timestamp NOT NULL DEFAULT current_timestamp(),
  PRIMARY KEY (`id`),
  KEY `idx_document_project` (`project_id`),
  KEY `fk_document_manager` (`uploaded_by`),
  KEY `fk_document_student` (`uploaded_by_student`),
  CONSTRAINT `fk_document_manager` FOREIGN KEY (`uploaded_by`) REFERENCES `managers` (`id`),
  CONSTRAINT `fk_document_student` FOREIGN KEY (`uploaded_by_student`) REFERENCES `students` (`id`) ON DELETE SET NULL,
  CONSTRAINT `fk_document_project` FOREIGN KEY (`project_id`) REFERENCES `projects` (`id`) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `documents`
--

LOCK TABLES `documents` WRITE;
/*!40000 ALTER TABLE `documents` DISABLE KEYS */;
/*!40000 ALTER TABLE `documents` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `manager_announcements`
--

DROP TABLE IF EXISTS `manager_announcements`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!40101 SET character_set_client = utf8 */;
CREATE TABLE `manager_announcements` (
  `id` int(11) NOT NULL AUTO_INCREMENT,
  `manager_id` int(11) NOT NULL,
  `title` varchar(255) NOT NULL,
  `content` text NOT NULL,
  `priority` enum('Low','Normal','High','Urgent') DEFAULT 'Normal',
  `is_active` tinyint(1) DEFAULT 1,
  `created_at` timestamp NOT NULL DEFAULT current_timestamp(),
  PRIMARY KEY (`id`),
  KEY `fk_announcement_manager` (`manager_id`),
  CONSTRAINT `fk_announcement_manager` FOREIGN KEY (`manager_id`) REFERENCES `managers` (`id`) ON DELETE CASCADE
) ENGINE=InnoDB AUTO_INCREMENT=2 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `manager_announcements`
--

LOCK TABLES `manager_announcements` WRITE;
/*!40000 ALTER TABLE `manager_announcements` DISABLE KEYS */;
INSERT INTO `manager_announcements` VALUES (1,1,'Project Proposal Submissions Open for Academic Year 2025-2026','All final year and pre-final year teams must submit proposals before the preliminary review deadline. Follow the official IEEE and university guidelines available in the Resource Center.','High',1,'2026-11-23 12:09:40');
/*!40000 ALTER TABLE `manager_announcements` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `managers`
--

DROP TABLE IF EXISTS `managers`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!40101 SET character_set_client = utf8 */;
CREATE TABLE `managers` (
  `id` int(11) NOT NULL AUTO_INCREMENT,
  `full_name` varchar(255) NOT NULL,
  `email` varchar(255) NOT NULL,
  `phone` varchar(50) NOT NULL,
  `designation` varchar(255) NOT NULL,
  `profile_image` varchar(500) DEFAULT NULL,
  `password_hash` varchar(255) NOT NULL,
  `role` varchar(50) DEFAULT 'manager',
  `created_at` timestamp NOT NULL DEFAULT current_timestamp(),
  `updated_at` timestamp NOT NULL DEFAULT current_timestamp() ON UPDATE current_timestamp(),
  PRIMARY KEY (`id`),
  UNIQUE KEY `email` (`email`),
  KEY `idx_manager_email` (`email`)
) ENGINE=InnoDB AUTO_INCREMENT=2 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

DROP TABLE IF EXISTS `manager_registration_requests`;
CREATE TABLE `manager_registration_requests` (
  `id` int(11) NOT NULL AUTO_INCREMENT,
  `full_name` varchar(255) NOT NULL,
  `email` varchar(255) NOT NULL,
  `password_hash` varchar(255) DEFAULT NULL,
  `phone` varchar(50) NOT NULL,
  `designation` varchar(255) NOT NULL,
  `status` enum('Pending','Approved','Rejected') NOT NULL DEFAULT 'Pending',
  `invitation_verified` tinyint(1) NOT NULL DEFAULT 0,
  `reviewed_by` int(11) DEFAULT NULL,
  `created_at` timestamp NOT NULL DEFAULT current_timestamp(),
  `reviewed_at` timestamp NULL DEFAULT NULL,
  PRIMARY KEY (`id`),
  UNIQUE KEY `uq_manager_registration_email` (`email`),
  KEY `idx_manager_registration_status` (`status`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

DROP TABLE IF EXISTS `manager_registration_settings`;
CREATE TABLE `manager_registration_settings` (
  `id` tinyint(4) NOT NULL,
  `code_hash` varchar(255) NOT NULL,
  `updated_by` int(11) NOT NULL,
  `updated_at` timestamp NOT NULL DEFAULT current_timestamp() ON UPDATE current_timestamp(),
  PRIMARY KEY (`id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

--
-- Dumping data for table `managers`
--

LOCK TABLES `managers` WRITE;
/*!40000 ALTER TABLE `managers` DISABLE KEYS */;
INSERT INTO `managers` VALUES (1,'Dr. Vikram Seth','manager@academicportal.com','+91 98765 43210','Head of Project Review Board',NULL,'$2a$10$XPqEBQCgnKOb6bGGyhAgzeHNnxIHOSXS956z3VCtWQyCAYf/dbjBK','manager','2026-11-23 12:09:39','2026-11-23 12:09:39');
/*!40000 ALTER TABLE `managers` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `milestones`
--

DROP TABLE IF EXISTS `milestones`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!40101 SET character_set_client = utf8 */;
CREATE TABLE `milestones` (
  `id` int(11) NOT NULL AUTO_INCREMENT,
  `project_id` int(11) NOT NULL,
  `stage_number` int(11) NOT NULL DEFAULT 1,
  `title` varchar(255) NOT NULL,
  `description` text DEFAULT NULL,
  `weight` decimal(5,2) NOT NULL DEFAULT 10.00,
  `start_date` date DEFAULT NULL,
  `due_date` date DEFAULT NULL,
  `status` enum('Pending','In Progress','Completed') DEFAULT 'Pending',
  `manager_remarks` text DEFAULT NULL,
  `updated_by` int(11) DEFAULT NULL,
  `updated_at` timestamp NOT NULL DEFAULT current_timestamp() ON UPDATE current_timestamp(),
  PRIMARY KEY (`id`),
  KEY `idx_milestone_project` (`project_id`),
  CONSTRAINT `fk_milestone_project` FOREIGN KEY (`project_id`) REFERENCES `projects` (`id`) ON DELETE CASCADE
) ENGINE=InnoDB AUTO_INCREMENT=46 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `milestones`
--

LOCK TABLES `milestones` WRITE;
/*!40000 ALTER TABLE `milestones` DISABLE KEYS */;
INSERT INTO `milestones` VALUES (1,1,1,'Project Registration',NULL,10.00,NULL,NULL,'Completed',NULL,NULL,'2026-11-23 12:09:40'),(2,1,2,'Project Approval',NULL,10.00,NULL,NULL,'Completed','Milestone marked completed upon project approval.',1,'2026-11-23 13:21:43'),(3,1,3,'Requirement Analysis',NULL,10.00,NULL,NULL,'Pending',NULL,NULL,'2026-11-23 12:09:40'),(4,1,4,'Design and Planning',NULL,10.00,NULL,NULL,'Pending',NULL,NULL,'2026-11-23 12:09:40'),(5,1,5,'Development',NULL,25.00,NULL,NULL,'Pending',NULL,NULL,'2026-11-23 12:09:40'),(6,1,6,'Testing and Validation',NULL,15.00,NULL,NULL,'Pending',NULL,NULL,'2026-11-23 12:09:40'),(7,1,7,'Documentation',NULL,10.00,NULL,NULL,'Pending',NULL,NULL,'2026-11-23 12:09:40'),(8,1,8,'Final Submission',NULL,5.00,NULL,NULL,'Pending',NULL,NULL,'2026-11-23 12:09:40'),(9,1,9,'Project Completion',NULL,5.00,NULL,NULL,'Pending',NULL,NULL,'2026-11-23 12:09:40'),(10,2,1,'Project Registration',NULL,10.00,NULL,NULL,'Completed',NULL,NULL,'2026-11-23 12:09:40'),(11,2,2,'Project Approval',NULL,10.00,NULL,NULL,'Completed',NULL,NULL,'2026-11-23 12:09:40'),(12,2,3,'Requirement Analysis',NULL,10.00,NULL,NULL,'Completed',NULL,NULL,'2026-11-23 12:09:40'),(13,2,4,'Design and Planning',NULL,10.00,NULL,NULL,'Completed',NULL,NULL,'2026-11-23 12:09:40'),(14,2,5,'Development',NULL,25.00,NULL,NULL,'In Progress',NULL,NULL,'2026-11-23 12:09:40'),(15,2,6,'Testing and Validation',NULL,15.00,NULL,NULL,'Pending',NULL,NULL,'2026-11-23 12:09:40'),(16,2,7,'Documentation',NULL,10.00,NULL,NULL,'Pending',NULL,NULL,'2026-11-23 12:09:40'),(17,2,8,'Final Submission',NULL,5.00,NULL,NULL,'Pending',NULL,NULL,'2026-11-23 12:09:40'),(18,2,9,'Project Completion',NULL,5.00,NULL,NULL,'Pending',NULL,NULL,'2026-11-23 12:09:40'),(19,3,1,'Project Registration','Submission of project proposal and team composition',10.00,NULL,NULL,'Completed',NULL,NULL,'2026-11-23 12:20:01'),(20,3,2,'Project Approval','Evaluation and formal approval by Project Manager',10.00,NULL,NULL,'Completed','Milestone marked completed upon project approval.',1,'2026-11-23 12:20:01'),(21,3,3,'Requirement Analysis','SRS document finalization and scope sign-off',10.00,NULL,NULL,'Pending',NULL,NULL,'2026-11-23 12:20:01'),(22,3,4,'Design and Planning','System architecture, UI wireframes, and database design',10.00,NULL,NULL,'Pending',NULL,NULL,'2026-11-23 12:20:01'),(23,3,5,'Development','Core functional modules coding and integration',25.00,NULL,NULL,'Pending',NULL,NULL,'2026-11-23 12:20:01'),(24,3,6,'Testing and Validation','Unit testing, user acceptance testing and defect fixing',15.00,NULL,NULL,'Pending',NULL,NULL,'2026-11-23 12:20:01'),(25,3,7,'Documentation','Project report, user manual, and thesis drafting',10.00,NULL,NULL,'Pending',NULL,NULL,'2026-11-23 12:20:01'),(26,3,8,'Final Submission','Final report, code repository, and presentation review',5.00,NULL,NULL,'Pending',NULL,NULL,'2026-11-23 12:20:01'),(27,3,9,'Project Completion','Final viva defense, certificate issuance, and project sign-off',5.00,NULL,NULL,'Pending',NULL,NULL,'2026-11-23 12:20:01'),(28,4,1,'Project Registration','Submission of project proposal and team composition',10.00,NULL,NULL,'Completed',NULL,NULL,'2026-11-23 12:33:24'),(29,4,2,'Project Approval','Evaluation and formal approval by Project Manager',10.00,NULL,NULL,'Completed','Milestone marked completed upon project approval.',1,'2026-11-23 12:33:24'),(30,4,3,'Requirement Analysis','SRS document finalization and scope sign-off',10.00,NULL,NULL,'Pending',NULL,NULL,'2026-11-23 12:33:24'),(31,4,4,'Design and Planning','System architecture, UI wireframes, and database design',10.00,NULL,NULL,'Pending',NULL,NULL,'2026-11-23 12:33:24'),(32,4,5,'Development','Core functional modules coding and integration',25.00,NULL,NULL,'Pending',NULL,NULL,'2026-11-23 12:33:24'),(33,4,6,'Testing and Validation','Unit testing, user acceptance testing and defect fixing',15.00,NULL,NULL,'Pending',NULL,NULL,'2026-11-23 12:33:24'),(34,4,7,'Documentation','Project report, user manual, and thesis drafting',10.00,NULL,NULL,'Pending',NULL,NULL,'2026-11-23 12:33:24'),(35,4,8,'Final Submission','Final report, code repository, and presentation review',5.00,NULL,NULL,'Pending',NULL,NULL,'2026-11-23 12:33:24'),(36,4,9,'Project Completion','Final viva defense, certificate issuance, and project sign-off',5.00,NULL,NULL,'Pending',NULL,NULL,'2026-11-23 12:33:24'),(37,5,1,'Project Registration','Submission of project proposal and team composition',10.00,NULL,NULL,'Completed',NULL,NULL,'2026-11-23 13:21:58'),(38,5,2,'Project Approval','Evaluation and formal approval by Project Manager',10.00,NULL,NULL,'Completed','Milestone marked completed upon project approval.',1,'2026-11-23 13:21:58'),(39,5,3,'Requirement Analysis','SRS document finalization and scope sign-off',10.00,NULL,NULL,'Pending',NULL,NULL,'2026-11-23 13:21:58'),(40,5,4,'Design and Planning','System architecture, UI wireframes, and database design',10.00,NULL,NULL,'Pending',NULL,NULL,'2026-11-23 13:21:58'),(41,5,5,'Development','Core functional modules coding and integration',25.00,NULL,NULL,'Pending',NULL,NULL,'2026-11-23 13:21:58'),(42,5,6,'Testing and Validation','Unit testing, user acceptance testing and defect fixing',15.00,NULL,NULL,'Pending',NULL,NULL,'2026-11-23 13:21:58'),(43,5,7,'Documentation','Project report, user manual, and thesis drafting',10.00,NULL,NULL,'Pending',NULL,NULL,'2026-11-23 13:21:58'),(44,5,8,'Final Submission','Final report, code repository, and presentation review',5.00,NULL,NULL,'Pending',NULL,NULL,'2026-11-23 13:21:58'),(45,5,9,'Project Completion','Final viva defense, certificate issuance, and project sign-off',5.00,NULL,NULL,'Pending',NULL,NULL,'2026-11-23 13:21:58');
/*!40000 ALTER TABLE `milestones` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `notifications`
--

DROP TABLE IF EXISTS `notifications`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!40101 SET character_set_client = utf8 */;
CREATE TABLE `notifications` (
  `id` int(11) NOT NULL AUTO_INCREMENT,
  `recipient_role` enum('manager','student') NOT NULL,
  `recipient_id` int(11) NOT NULL,
  `project_id` int(11) DEFAULT NULL,
  `title` varchar(255) NOT NULL,
  `message` text NOT NULL,
  `type` varchar(50) DEFAULT 'info',
  `is_read` tinyint(1) DEFAULT 0,
  `created_at` timestamp NOT NULL DEFAULT current_timestamp(),
  PRIMARY KEY (`id`),
  KEY `idx_notification_user` (`recipient_role`,`recipient_id`,`is_read`),
  KEY `fk_notification_project` (`project_id`),
  CONSTRAINT `fk_notification_project` FOREIGN KEY (`project_id`) REFERENCES `projects` (`id`) ON DELETE CASCADE
) ENGINE=InnoDB AUTO_INCREMENT=16 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `notifications`
--

LOCK TABLES `notifications` WRITE;
/*!40000 ALTER TABLE `notifications` DISABLE KEYS */;
INSERT INTO `notifications` VALUES (1,'manager',0,3,'New Project Submission','A new project \"Autonomous Drone Navigation & Aerial Mapping\" (PRJ-1003) has been submitted by Rahul Sharma for approval.','project',0,'2026-11-23 12:20:01'),(2,'student',1,3,'Project Approved! =ÉƒÎ','Congratulations! Your project \"Autonomous Drone Navigation & Aerial Mapping\" (PRJ-1003) has been formally approved.','project',1,'2026-11-23 12:20:01'),(3,'manager',0,3,'New Payment Submitted for Verification','Payment of GÈ¶6,000 submitted for project \"Autonomous Drone Navigation & Aerial Mapping\" (PRJ-1003) by student. UTR: UTR20261795436401780. Please verify.','payment',0,'2026-11-23 12:20:02'),(4,'student',1,3,'Payment Verified Successfully! =É∆¶','Your payment of GÈ¶6,000 (UTR: UTR20261795436401780) has been verified. Remaining project balance: GÈ¶12,000.','payment',1,'2026-11-23 12:20:02'),(5,'manager',0,4,'New Project Submission','A new project \"Autonomous Drone Navigation & Aerial Mapping\" (PRJ-1004) has been submitted by Rahul Sharma for approval.','project',0,'2026-11-23 12:33:24'),(6,'student',1,4,'Project Approved! =ÉƒÎ','Congratulations! Your project \"Autonomous Drone Navigation & Aerial Mapping\" (PRJ-1004) has been formally approved.','project',1,'2026-11-23 12:33:24'),(7,'manager',0,4,'New Payment Submitted for Verification','Payment of GÈ¶6,000 submitted for project \"Autonomous Drone Navigation & Aerial Mapping\" (PRJ-1004) by student. UTR: UTR20261795437204968. Please verify.','payment',0,'2026-11-23 12:33:25'),(8,'student',1,4,'Payment Verified Successfully! =É∆¶','Your payment of GÈ¶6,000 (UTR: UTR20261795437204968) has been verified. Remaining project balance: GÈ¶12,000.','payment',1,'2026-11-23 12:33:25'),(9,'student',1,1,'Payment Adjustment Recorded','An authorized payment adjustment (Waiver of GÈ¶1,000) was applied to your project. New outstanding balance: GÈ¶14,000. Note: Academic Excellence Review Board Waiver of GÈ¶1,000','payment',1,'2026-11-23 13:21:43'),(10,'student',1,1,'Modifications Requested','Manager requested modifications for project \"Smart Energy Management System\": Please update system block diagrams and add IEEE references.','project',1,'2026-11-23 13:21:43'),(11,'student',1,1,'Project Approved! =ÉƒÎ','Congratulations! Your project \"Smart Energy Management System\" (PRJ-1001) has been formally approved.','project',1,'2026-11-23 13:21:43'),(12,'manager',0,5,'New Project Submission','A new project \"Autonomous Drone Navigation & Aerial Mapping\" (PRJ-1005) has been submitted by Rahul Sharma for approval.','project',0,'2026-11-23 13:21:58'),(13,'student',1,5,'Project Approved! =ÉƒÎ','Congratulations! Your project \"Autonomous Drone Navigation & Aerial Mapping\" (PRJ-1005) has been formally approved.','project',0,'2026-11-23 13:21:58'),(14,'manager',0,5,'New Payment Submitted for Verification','Payment of GÈ¶6,000 submitted for project \"Autonomous Drone Navigation & Aerial Mapping\" (PRJ-1005) by student. UTR: UTR20261795440118513. Please verify.','payment',0,'2026-11-23 13:21:58'),(15,'student',1,5,'Payment Verified Successfully! =É∆¶','Your payment of GÈ¶6,000 (UTR: UTR20261795440118513) has been verified. Remaining project balance: GÈ¶12,000.','payment',0,'2026-11-23 13:21:58');
/*!40000 ALTER TABLE `notifications` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `password_reset_tokens`
--

DROP TABLE IF EXISTS `password_reset_tokens`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!40101 SET character_set_client = utf8 */;
CREATE TABLE `password_reset_tokens` (
  `id` int(11) NOT NULL AUTO_INCREMENT,
  `user_role` enum('manager','student') NOT NULL,
  `user_id` int(11) NOT NULL,
  `token_hash` varchar(255) NOT NULL,
  `expires_at` timestamp NOT NULL DEFAULT current_timestamp() ON UPDATE current_timestamp(),
  `used_at` timestamp NULL DEFAULT NULL,
  `created_at` timestamp NOT NULL DEFAULT current_timestamp(),
  PRIMARY KEY (`id`),
  KEY `idx_reset_token` (`token_hash`),
  KEY `idx_reset_user` (`user_role`,`user_id`)
) ENGINE=InnoDB AUTO_INCREMENT=3 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `password_reset_tokens`
--

LOCK TABLES `password_reset_tokens` WRITE;
/*!40000 ALTER TABLE `password_reset_tokens` DISABLE KEYS */;
INSERT INTO `password_reset_tokens` VALUES (1,'student',1,'d9c3c49847d284f5402a32440421dcd1e0d4ff4c80a5d0f8','2026-11-23 12:20:54','2026-11-23 12:20:54','2026-11-23 12:20:54'),(2,'student',1,'02c3016aed5b6a0402826f375d4e5b8d3b5104d6943f0db9','2026-11-23 12:32:40','2026-11-23 12:32:40','2026-11-23 12:32:40');
/*!40000 ALTER TABLE `password_reset_tokens` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `payment_adjustments`
--

DROP TABLE IF EXISTS `payment_adjustments`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!40101 SET character_set_client = utf8 */;
CREATE TABLE `payment_adjustments` (
  `id` int(11) NOT NULL AUTO_INCREMENT,
  `project_id` int(11) NOT NULL,
  `amount` decimal(10,2) NOT NULL,
  `adjustment_type` enum('Waiver','Discount','Refund','Penalty','Other') NOT NULL,
  `reason` text NOT NULL,
  `recorded_by` int(11) NOT NULL,
  `created_at` timestamp NOT NULL DEFAULT current_timestamp(),
  PRIMARY KEY (`id`),
  KEY `idx_adj_project` (`project_id`),
  KEY `fk_adj_manager` (`recorded_by`),
  CONSTRAINT `fk_adj_manager` FOREIGN KEY (`recorded_by`) REFERENCES `managers` (`id`),
  CONSTRAINT `fk_adj_project` FOREIGN KEY (`project_id`) REFERENCES `projects` (`id`)
) ENGINE=InnoDB AUTO_INCREMENT=2 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `payment_adjustments`
--

LOCK TABLES `payment_adjustments` WRITE;
/*!40000 ALTER TABLE `payment_adjustments` DISABLE KEYS */;
INSERT INTO `payment_adjustments` VALUES (1,1,1000.00,'Waiver','Academic Excellence Review Board Waiver of GÈ¶1,000',1,'2026-11-23 13:21:43');
/*!40000 ALTER TABLE `payment_adjustments` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `payments`
--

DROP TABLE IF EXISTS `payments`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!40101 SET character_set_client = utf8 */;
CREATE TABLE `payments` (
  `id` int(11) NOT NULL AUTO_INCREMENT,
  `project_id` int(11) NOT NULL,
  `student_id` int(11) NOT NULL,
  `amount` decimal(10,2) NOT NULL,
  `payment_method` varchar(50) DEFAULT 'UPI',
  `upi_transaction_id` varchar(100) NOT NULL,
  `payment_screenshot` varchar(500) DEFAULT NULL,
  `payment_status` enum('Not Paid','Pending Verification','Verified','Rejected','Partially Paid','Fully Paid') DEFAULT 'Pending Verification',
  `verified_by` int(11) DEFAULT NULL,
  `verification_remarks` text DEFAULT NULL,
  `submitted_at` timestamp NOT NULL DEFAULT current_timestamp(),
  `verified_at` timestamp NULL DEFAULT NULL,
  PRIMARY KEY (`id`),
  UNIQUE KEY `upi_transaction_id` (`upi_transaction_id`),
  KEY `idx_payment_project` (`project_id`),
  KEY `idx_payment_student` (`student_id`),
  KEY `idx_payment_status` (`payment_status`),
  KEY `idx_payment_utr` (`upi_transaction_id`),
  KEY `fk_payment_manager` (`verified_by`),
  CONSTRAINT `fk_payment_manager` FOREIGN KEY (`verified_by`) REFERENCES `managers` (`id`) ON DELETE SET NULL,
  CONSTRAINT `fk_payment_project` FOREIGN KEY (`project_id`) REFERENCES `projects` (`id`),
  CONSTRAINT `fk_payment_student` FOREIGN KEY (`student_id`) REFERENCES `students` (`id`)
) ENGINE=InnoDB AUTO_INCREMENT=5 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `payments`
--

LOCK TABLES `payments` WRITE;
/*!40000 ALTER TABLE `payments` DISABLE KEYS */;
INSERT INTO `payments` VALUES (1,2,1,5000.00,'UPI','UPI/20260115/9988112233',NULL,'Verified',1,'Advance payment of GÈ¶5,000 verified against bank credit transaction.','2026-11-18 12:09:40','2026-11-19 12:09:40'),(2,3,1,6000.00,'UPI','UTR20261795436401780',NULL,'Verified',1,'Verified against bank statement reference.','2026-11-23 12:20:01','2026-11-23 12:20:02'),(3,4,1,6000.00,'UPI','UTR20261795437204968',NULL,'Verified',1,'Verified against bank statement reference.','2026-11-23 12:33:25','2026-11-23 12:33:25'),(4,5,1,6000.00,'UPI','UTR20261795440118513',NULL,'Verified',1,'Verified against bank statement reference.','2026-11-23 13:21:58','2026-11-23 13:21:58');
/*!40000 ALTER TABLE `payments` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `project_members`
--

DROP TABLE IF EXISTS `project_members`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!40101 SET character_set_client = utf8 */;
CREATE TABLE `project_members` (
  `id` int(11) NOT NULL AUTO_INCREMENT,
  `project_id` int(11) NOT NULL,
  `student_id` int(11) DEFAULT NULL,
  `full_name` varchar(255) NOT NULL,
  `email` varchar(255) NOT NULL,
  `phone` varchar(50) NOT NULL,
  `college` varchar(255) NOT NULL,
  `department` varchar(255) DEFAULT NULL,
  `is_team_leader` tinyint(1) DEFAULT 0,
  `created_at` timestamp NOT NULL DEFAULT current_timestamp(),
  PRIMARY KEY (`id`),
  KEY `idx_member_project` (`project_id`),
  CONSTRAINT `fk_member_project` FOREIGN KEY (`project_id`) REFERENCES `projects` (`id`) ON DELETE CASCADE
) ENGINE=InnoDB AUTO_INCREMENT=12 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `project_members`
--

LOCK TABLES `project_members` WRITE;
/*!40000 ALTER TABLE `project_members` DISABLE KEYS */;
INSERT INTO `project_members` VALUES (1,1,1,'Rahul Sharma','rahul.sharma@college.edu','+91 91234 56789','ABC College of Engineering','Electrical & Electronics',1,'2026-11-23 12:09:40'),(2,1,NULL,'Sneha Patel','sneha.patel@college.edu','+91 98765 11111','ABC College of Engineering','Electrical & Electronics',0,'2026-11-23 12:09:40'),(3,1,NULL,'Amit Verma','amit.verma@college.edu','+91 98765 22222','ABC College of Engineering','Electrical & Electronics',0,'2026-11-23 12:09:40'),(4,2,1,'Rahul Sharma','rahul.sharma@college.edu','+91 91234 56789','XYZ College of Technology','Computer Science',1,'2026-11-23 12:09:40'),(5,2,NULL,'Kunal Roy','kunal.roy@xyz.edu','+91 97777 44444','XYZ College of Technology','Computer Science',0,'2026-11-23 12:09:40'),(6,3,NULL,'Rahul Sharma','rahul.sharma@college.edu','+91 91234 56789','Indian Institute of Engineering & Technology','Computer Science & Engineering',1,'2026-11-23 12:20:01'),(7,3,NULL,'Aditya Sen','aditya.sen@college.edu','+91 98888 77777','Indian Institute of Engineering & Technology','Computer Science & Engineering',0,'2026-11-23 12:20:01'),(8,4,NULL,'Rahul Sharma','rahul.sharma@college.edu','+91 91234 56789','Indian Institute of Engineering & Technology','Computer Science & Engineering',1,'2026-11-23 12:33:24'),(9,4,NULL,'Aditya Sen','aditya.sen@college.edu','+91 98888 77777','Indian Institute of Engineering & Technology','Computer Science & Engineering',0,'2026-11-23 12:33:24'),(10,5,NULL,'Rahul Sharma','rahul.sharma@college.edu','+91 91234 56789','Indian Institute of Engineering & Technology','Computer Science & Engineering',1,'2026-11-23 13:21:58'),(11,5,NULL,'Aditya Sen','aditya.sen@college.edu','+91 98888 77777','Indian Institute of Engineering & Technology','Computer Science & Engineering',0,'2026-11-23 13:21:58');
/*!40000 ALTER TABLE `project_members` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `project_status_history`
--

DROP TABLE IF EXISTS `project_status_history`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!40101 SET character_set_client = utf8 */;
CREATE TABLE `project_status_history` (
  `id` int(11) NOT NULL AUTO_INCREMENT,
  `project_id` int(11) NOT NULL,
  `previous_status` varchar(50) NOT NULL,
  `new_status` varchar(50) NOT NULL,
  `remarks` text DEFAULT NULL,
  `changed_by` int(11) NOT NULL,
  `created_at` timestamp NOT NULL DEFAULT current_timestamp(),
  PRIMARY KEY (`id`),
  KEY `idx_status_project` (`project_id`),
  CONSTRAINT `fk_status_project` FOREIGN KEY (`project_id`) REFERENCES `projects` (`id`) ON DELETE CASCADE
) ENGINE=InnoDB AUTO_INCREMENT=6 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `project_status_history`
--

LOCK TABLES `project_status_history` WRITE;
/*!40000 ALTER TABLE `project_status_history` DISABLE KEYS */;
INSERT INTO `project_status_history` VALUES (1,2,'Pending','Approved','Project proposal accepted.',1,'2026-11-23 12:09:40'),(2,4,'Pending','Approved','Project proposal accepted. Proceed to requirement analysis.',1,'2026-11-23 12:33:24'),(3,1,'Pending','Changes Requested','Please update system block diagrams and add IEEE references.',1,'2026-11-23 13:21:43'),(4,1,'Pending','Approved','Revisions verified and approved. Proceed to Requirement Analysis.',1,'2026-11-23 13:21:43'),(5,5,'Pending','Approved','Project proposal accepted. Proceed to requirement analysis.',1,'2026-11-23 13:21:58');
/*!40000 ALTER TABLE `project_status_history` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `projects`
--

DROP TABLE IF EXISTS `projects`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!40101 SET character_set_client = utf8 */;
CREATE TABLE `projects` (
  `id` int(11) NOT NULL AUTO_INCREMENT,
  `project_code` varchar(50) NOT NULL,
  `project_name` varchar(255) NOT NULL,
  `description` text NOT NULL,
  `category` varchar(150) NOT NULL,
  `technology` varchar(255) NOT NULL,
  `college` varchar(255) NOT NULL,
  `department` varchar(255) NOT NULL,
  `academic_year` varchar(100) NOT NULL,
  `student_id` int(11) NOT NULL,
  `team_leader_id` int(11) DEFAULT NULL,
  `team_leader_name` varchar(255) NOT NULL,
  `member_count` int(11) NOT NULL DEFAULT 1,
  `start_date` date NOT NULL,
  `expected_completion_date` date NOT NULL,
  `additional_remarks` text DEFAULT NULL,
  `approval_status` enum('Draft','Pending','Under Review','Changes Requested','Approved','Rejected','In Progress','Completed') DEFAULT 'Pending',
  `progress_percentage` decimal(5,2) DEFAULT 0.00,
  `current_stage` varchar(100) DEFAULT 'Project Registration',
  `total_fees` decimal(10,2) DEFAULT 0.00,
  `advance_required` decimal(10,2) DEFAULT 0.00,
  `verified_paid_amount` decimal(10,2) DEFAULT 0.00,
  `remaining_amount` decimal(10,2) DEFAULT 0.00,
  `payment_status` enum('Not Paid','Pending Verification','Verified','Rejected','Partially Paid','Fully Paid') DEFAULT 'Not Paid',
  `manager_remarks` text DEFAULT NULL,
  `approved_at` timestamp NULL DEFAULT NULL,
  `created_at` timestamp NOT NULL DEFAULT current_timestamp(),
  `updated_at` timestamp NOT NULL DEFAULT current_timestamp() ON UPDATE current_timestamp(),
  PRIMARY KEY (`id`),
  UNIQUE KEY `project_code` (`project_code`),
  KEY `idx_project_status` (`approval_status`),
  KEY `idx_project_student` (`student_id`),
  KEY `idx_project_college` (`college`),
  CONSTRAINT `fk_project_student` FOREIGN KEY (`student_id`) REFERENCES `students` (`id`)
) ENGINE=InnoDB AUTO_INCREMENT=6 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `projects`
--

LOCK TABLES `projects` WRITE;
/*!40000 ALTER TABLE `projects` DISABLE KEYS */;
INSERT INTO `projects` VALUES (1,'PRJ-1001','Smart Energy Management System','An IoT and Machine Learning platform to optimize grid electrical consumption and detect power anomalies in academic buildings.','IoT & Embedded Systems','Node.js, Python, MQTT, ESP32, React','ABC College of Engineering','Electrical & Electronics','2025-2026',1,NULL,'Rahul Sharma',3,'2026-01-10','2026-05-30',NULL,'Approved',20.00,'Project Approval',15000.00,5000.00,0.00,15000.00,'Not Paid','Revisions verified and approved. Proceed to Requirement Analysis.','2026-11-23 13:21:43','2026-11-23 12:09:40','2026-11-23 13:21:43'),(2,'PRJ-1002','AI Attendance & Automated Monitoring System','Deep learning face recognition and biometric verification platform for university lecture halls.','Artificial Intelligence','Python, OpenCV, PyTorch, React, Fastify','XYZ College of Technology','Computer Science & Engineering','2025-2026',1,NULL,'Rahul Sharma',2,'2026-01-05','2026-06-15',NULL,'Approved',40.00,'Design and Planning',15000.00,5000.00,5000.00,10000.00,'Partially Paid','Project plan and preliminary design verified and approved.','2026-11-23 12:09:40','2026-11-23 12:09:40','2026-11-23 12:09:40'),(3,'PRJ-1003','Autonomous Drone Navigation & Aerial Mapping','An AI-powered drone telemetry system with computer vision SLAM for academic surveying.','Artificial Intelligence','Python, ROS, OpenCV, TensorFlow, React','Indian Institute of Engineering & Technology','Computer Science & Engineering','Final Year (2025-2026)',1,NULL,'Rahul Sharma',2,'2026-02-01','2026-07-31',NULL,'Approved',20.00,'Project Approval',18000.00,6000.00,6000.00,12000.00,'Partially Paid','Project proposal accepted. Proceed to requirement analysis.','2026-11-23 12:20:01','2026-11-23 12:20:01','2026-11-23 12:20:02'),(4,'PRJ-1004','Autonomous Drone Navigation & Aerial Mapping','An AI-powered drone telemetry system with computer vision SLAM for academic surveying.','Artificial Intelligence','Python, ROS, OpenCV, TensorFlow, React','Indian Institute of Engineering & Technology','Computer Science & Engineering','Final Year (2025-2026)',1,NULL,'Rahul Sharma',2,'2026-02-01','2026-07-31',NULL,'Approved',20.00,'Project Approval',18000.00,6000.00,6000.00,12000.00,'Partially Paid','Project proposal accepted. Proceed to requirement analysis.','2026-11-23 12:33:24','2026-11-23 12:33:24','2026-11-23 12:33:25'),(5,'PRJ-1005','Autonomous Drone Navigation & Aerial Mapping','An AI-powered drone telemetry system with computer vision SLAM for academic surveying.','Artificial Intelligence','Python, ROS, OpenCV, TensorFlow, React','Indian Institute of Engineering & Technology','Computer Science & Engineering','Final Year (2025-2026)',1,NULL,'Rahul Sharma',2,'2026-02-01','2026-07-31',NULL,'Approved',20.00,'Project Approval',18000.00,6000.00,6000.00,12000.00,'Partially Paid','Project proposal accepted. Proceed to requirement analysis.','2026-11-23 13:21:58','2026-11-23 13:21:58','2026-11-23 13:21:58');
/*!40000 ALTER TABLE `projects` ENABLE KEYS */;
UNLOCK TABLES;
ALTER TABLE `projects` ADD COLUMN `manual_progress_override` TINYINT(1) NOT NULL DEFAULT 0 AFTER `progress_percentage`;

--
-- Table structure for table `students`
--

DROP TABLE IF EXISTS `students`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!40101 SET character_set_client = utf8 */;
CREATE TABLE `students` (
  `id` int(11) NOT NULL AUTO_INCREMENT,
  `full_name` varchar(255) NOT NULL,
  `email` varchar(255) NOT NULL,
  `phone` varchar(50) NOT NULL,
  `college` varchar(255) NOT NULL,
  `department` varchar(255) NOT NULL,
  `academic_year` varchar(100) NOT NULL,
  `profile_image` varchar(500) DEFAULT NULL,
  `password_hash` varchar(255) NOT NULL,
  `role` varchar(50) DEFAULT 'student',
  `created_at` timestamp NOT NULL DEFAULT current_timestamp(),
  `updated_at` timestamp NOT NULL DEFAULT current_timestamp() ON UPDATE current_timestamp(),
  PRIMARY KEY (`id`),
  UNIQUE KEY `email` (`email`),
  KEY `idx_student_email` (`email`),
  KEY `idx_student_college` (`college`)
) ENGINE=InnoDB AUTO_INCREMENT=2 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `students`
--

LOCK TABLES `students` WRITE;
/*!40000 ALTER TABLE `students` DISABLE KEYS */;
INSERT INTO `students` VALUES (1,'Rahul Sharma','rahul.sharma@college.edu','+91 91234 56789','Indian Institute of Engineering & Technology','Computer Science & Engineering','Final Year (2025-2026)',NULL,'$2a$10$OJ8Q5AKO2g5RPyACSTVYteOfbAU0TN.PNm9Ibwr8zT0038w0yJmBm','student','2026-11-23 12:09:39','2026-11-23 12:32:40');
/*!40000 ALTER TABLE `students` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `upi_settings`
--

DROP TABLE IF EXISTS `upi_settings`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!40101 SET character_set_client = utf8 */;
CREATE TABLE `upi_settings` (
  `id` int(11) NOT NULL AUTO_INCREMENT,
  `upi_id` varchar(100) NOT NULL,
  `account_display_name` varchar(255) NOT NULL,
  `payment_instructions` text DEFAULT NULL,
  `is_active` tinyint(1) DEFAULT 1,
  `updated_at` timestamp NOT NULL DEFAULT current_timestamp() ON UPDATE current_timestamp(),
  PRIMARY KEY (`id`)
) ENGINE=InnoDB AUTO_INCREMENT=2 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `upi_settings`
--

LOCK TABLES `upi_settings` WRITE;
/*!40000 ALTER TABLE `upi_settings` DISABLE KEYS */;
INSERT INTO `upi_settings` VALUES (1,'academicprojects@upi','Academic Project Monitoring Cell','Scan the dynamic QR code with any UPI application (GPay, PhonePe, Paytm, BHIM). Verify the payee name before completing the payment. Save the 12-digit UTR reference ID and screenshot for manager verification.',1,'2026-11-23 12:09:39');
/*!40000 ALTER TABLE `upi_settings` ENABLE KEYS */;
UNLOCK TABLES;
UPDATE `upi_settings`
SET `account_display_name` = 'Academic Project Monitoring Cell - Webdroid'
WHERE `id` = 1;
/*!40103 SET TIME_ZONE=@OLD_TIME_ZONE */;

/*!40101 SET SQL_MODE=@OLD_SQL_MODE */;
/*!40014 SET FOREIGN_KEY_CHECKS=@OLD_FOREIGN_KEY_CHECKS */;
/*!40014 SET UNIQUE_CHECKS=@OLD_UNIQUE_CHECKS */;
/*!40101 SET CHARACTER_SET_CLIENT=@OLD_CHARACTER_SET_CLIENT */;
/*!40101 SET CHARACTER_SET_RESULTS=@OLD_CHARACTER_SET_RESULTS */;
/*!40101 SET COLLATION_CONNECTION=@OLD_COLLATION_CONNECTION */;
/*!40111 SET SQL_NOTES=@OLD_SQL_NOTES */;

-- Dump completed on 2026-11-23 19:01:56
