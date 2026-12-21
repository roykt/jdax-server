const express = require("express");
const controller = require("../controllers/team-member.controller");

const router = express.Router();

router.post("/", controller.createTeamMember);
router.get("/", controller.getTeamMembers);
router.get("/:id", controller.getTeamMember);
router.put("/:id", controller.updateTeamMember);
router.delete("/:id", controller.deleteTeamMember);

module.exports = router;
