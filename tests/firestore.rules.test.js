const { before, after, test } = require("node:test");
const assert = require("node:assert/strict");
const {
  initializeTestEnvironment,
  assertSucceeds,
  assertFails
} = require("@firebase/rules-unit-testing");
const {
  doc,
  getDoc,
  setDoc,
  updateDoc,
  serverTimestamp
} = require("firebase/firestore");
const fs = require("node:fs");

let testEnv;

before(async () => {
  testEnv = await initializeTestEnvironment({
    projectId: "demo-madrassati-lab",
    firestore: {
      rules: fs.readFileSync("firestore.rules", "utf8")
    }
  });

  await testEnv.withSecurityRulesDisabled(async (context) => {
    const db = context.firestore();

    await setDoc(doc(db, "users/manager-1"), {
      uid: "manager-1", email: "manager@example.test", role: "مدير", status: "active"
    });
    await setDoc(doc(db, "users/teacher-1"), {
      uid: "teacher-1", email: "teacher@example.test", role: "أستاذ", status: "active"
    });
    await setDoc(doc(db, "users/teacher-2"), {
      uid: "teacher-2", email: "teacher2@example.test", role: "أستاذ", status: "active"
    });
    await setDoc(doc(db, "schools/school-1"), {
      ownerUid: "manager-1", name: "مدرسة الاختبار", inviteCode: "CODE1"
    });
    await setDoc(doc(db, "inviteCodes/CODE1"), {
      ownerUid: "manager-1", schoolId: "school-1"
    });
    await setDoc(doc(db, "schools/school-1/joinRequests/teacher-1"), {
      teacherUid: "teacher-1", status: "مرفوض", inviteCode: "CODE1"
    });
    await setDoc(doc(db, "schools/school-1/joinRequests/teacher-2"), {
      teacherUid: "teacher-2", status: "قيد الانتظار", inviteCode: "CODE1"
    });
    await setDoc(doc(db, "schools/school-1/members/teacher-2"), {
      uid: "teacher-2", role: "أستاذ", status: "active"
    });
    await setDoc(doc(db, "schools/school-1/classes/class-assigned"), {
      name: "القسم التحضيري", level: "قسم تحضيري",
      createdBy: "manager-1", assignedTeacherUids: ["teacher-2"]
    });
    await setDoc(doc(db, "schools/school-1/classes/class-private"), {
      name: "قسم غير مسند", level: "السنة الأولى",
      createdBy: "manager-1", assignedTeacherUids: []
    });
  });
});

after(async () => {
  if (testEnv) await testEnv.cleanup();
});

test("teacher can create a valid join request with the correct invite code", async () => {
  const db = testEnv.authenticatedContext("teacher-2", {
    email: "teacher2@example.test"
  }).firestore();

  await assertSucceeds(setDoc(
    doc(db, "schools/school-1/joinRequests/new-teacher-request"),
    {
      teacherUid: "teacher-2",
      status: "قيد الانتظار",
      inviteCode: "CODE1",
      createdAt: serverTimestamp()
    }
  ));
});

test("a teacher cannot re-submit a rejected request at the same document path", async () => {
  const db = testEnv.authenticatedContext("teacher-1", {
    email: "teacher@example.test"
  }).firestore();

  // Current rules permit create but not update/delete on joinRequests.
  // Since the rejected request document already exists, setDoc is an update.
  await assertFails(setDoc(
    doc(db, "schools/school-1/joinRequests/teacher-1"),
    {
      teacherUid: "teacher-1",
      status: "قيد الانتظار",
      inviteCode: "CODE1",
      createdAt: serverTimestamp()
    }
  ));
});

test("a non-owner cannot approve a teacher request", async () => {
  const db = testEnv.authenticatedContext("teacher-2", {
    email: "teacher2@example.test"
  }).firestore();

  await assertFails(updateDoc(
    doc(db, "schools/school-1/joinRequests/teacher-2"),
    { status: "مقبول", reviewedAt: serverTimestamp() }
  ));
});

test("the school owner can review a pending request", async () => {
  const db = testEnv.authenticatedContext("manager-1", {
    email: "manager@example.test"
  }).firestore();

  await assertSucceeds(updateDoc(
    doc(db, "schools/school-1/joinRequests/teacher-2"),
    { status: "مقبول", reviewedAt: serverTimestamp() }
  ));
});

test("an assigned active teacher can read their class but not an unassigned class", async () => {
  const db = testEnv.authenticatedContext("teacher-2", {
    email: "teacher2@example.test"
  }).firestore();

  await assertSucceeds(getDoc(
    doc(db, "schools/school-1/classes/class-assigned")
  ));
  await assertFails(getDoc(
    doc(db, "schools/school-1/classes/class-private")
  ));
});
