const express = require("express");
const router = express.Router();

const authController = require("../controllers/authController");
const userController = require("../controllers/userController");
const accessController = require("../controllers/accessController");
const subjectController = require("../controllers/subjectController");
const moduleController = require("../controllers/moduleController");
const lessonController = require("../controllers/lessonController");

const upload = require("../middlewares/upload");
const authMiddleware = require("../middlewares/authMiddleware");
const validateLessonBody = require("../middlewares/validateLessonBody");

//GET
router.get("/users", authMiddleware, userController.getAllUsers);
router.get("/access", authMiddleware, accessController.getAllAccess);
router.get("/subject", authMiddleware, subjectController.getAllSubject);
router.get("/module", authMiddleware, moduleController.getAllModule);
router.get("/lesson", authMiddleware, lessonController.getAllLesson);

//POST
router.post("/users", authMiddleware, authController.register);
router.post("/access", authMiddleware, accessController.createAccess);
router.post("/subject", authMiddleware, subjectController.createSubject);
router.post("/module", authMiddleware, moduleController.createModule);
router.post(
  "/lesson",
  authMiddleware,
  upload.any(),
  validateLessonBody,
  lessonController.createLesson
);

router.post("/logout", authMiddleware, authController.logout);

//PUT
router.put(`/users/:id`, authMiddleware, userController.updateUser);
router.put("/access/:id", authMiddleware, accessController.updateAccess);
router.put("/subject/:id", authMiddleware, subjectController.updateSubject);
router.put("/module/:id", authMiddleware, moduleController.updateModule);
router.put(
  "/lesson/:id",
  authMiddleware,
  upload.any(),
  validateLessonBody,
  lessonController.updateLesson
);

//PATCH
router.patch(
  `/change_password/:id`,
  authMiddleware,
  userController.change_password
);

router.patch(
  `/reset_password/:id`,
  authMiddleware,
  userController.reset_password
);

//DELETE
router.delete("/access/:id", authMiddleware, accessController.archive);
router.delete("/users/:id", authMiddleware, userController.archive);
router.delete("/subject/:id", authMiddleware, subjectController.archive);

//POST ANONIMOUS
router.post("/login", authController.login);

module.exports = router;
