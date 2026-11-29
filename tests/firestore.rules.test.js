const { before, after, test } = require("node:test");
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
    firestore: { rules: fs.readFileSync("firestore.rules", "utf8") }
  });

  await testEnv.withSecurityRulesDisabled(async (context) => {
    const db = context.firestore();
    await setDoc(doc(db, "users/manager-1"), {
      uid: "manager-1", email: "manager@example.test", role: "مدير", status: "active"
    });
    for (const [uid, email] of [
      ["teacher-1", "teacher@example.test"],
      ["teacher-2", "teacher2@example.test"],
      ["teacher-3", "teacher3@example.test"]
    ]) {
      await setDoc(doc(db, `users/${uid}`), { uid, email, role: "أستاذ", status: "active" });
    }
    await setDoc(doc(db, "schools/school-1"), {
      ownerUid: "manager-1", name: "مدرسة الاختبار", inviteCode: "CODE1"
    });
    await setDoc(doc(db, "inviteCodes/CODE1"), {
      ownerUid: "manager-1", schoolId: "school-1"
    });
    await setDoc(doc(db, "schools/school-1/joinRequests/teacher-1"), {
      teacherUid: "teacher-1", teacherEmail: "teacher@example.test",
      teacherName: "أستاذ الاختبار", status: "مرفوض", inviteCode: "CODE1",
      reviewedAt: new Date()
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
  const db = testEnv.authenticatedContext("teacher-3", {
    email: "teacher3@example.test"
  }).firestore();

  await assertSucceeds(setDoc(
    doc(db, "schools/school-1/joinRequests/teacher-3"),
    {
      teacherUid: "teacher-3", teacherEmail: "teacher3@example.test",
      teacherName: "أستاذ جديد", status: "قيد الانتظار",
      inviteCode: "CODE1", createdAt: serverTimestamp()
    }
  ));
});

test("a rejected teacher can submit a fresh join request to the same school", async () => {
  const db = testEnv.authenticatedContext("teacher-1", {
    email: "teacher@example.test"
  }).firestore();

  await assertSucceeds(setDoc(
    doc(db, "schools/school-1/joinRequests/teacher-1"),
    {
      teacherUid: "teacher-1", teacherEmail: "teacher@example.test",
      teacherName: "أستاذ الاختبار", status: "قيد الانتظار",
      inviteCode: "CODE1", createdAt: serverTimestamp()
    }
  ));
});

test("a teacher cannot overwrite a request that is still pending", async () => {
  const db = testEnv.authenticatedContext("teacher-2", {
    email: "teacher2@example.test"
  }).firestore();

  await assertFails(setDoc(
    doc(db, "schools/school-1/joinRequests/teacher-2"),
    {
      teacherUid: "teacher-2", teacherEmail: "teacher2@example.test",
      teacherName: "محاولة تغيير", status: "قيد الانتظار",
      inviteCode: "CODE1", createdAt: serverTimestamp()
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

  await assertSucceeds(getDoc(doc(db, "schools/school-1/classes/class-assigned")));
  await assertFails(getDoc(doc(db, "schools/school-1/classes/class-private")));
});

test("an assigned active teacher can create a pupil in their class", async () => {
  const db = testEnv.authenticatedContext("teacher-2", {
    email: "teacher2@example.test"
  }).firestore();

  await assertSucceeds(setDoc(
    doc(db, "schools/school-1/classes/class-assigned/pupils/pupil-1"),
    {
      name: "تلميذ تجريبي",
      createdBy: "teacher-2",
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp()
    }
  ));
});

test("a teacher cannot read or create pupils in a class not assigned to them", async () => {
  const db = testEnv.authenticatedContext("teacher-3", {
    email: "teacher3@example.test"
  }).firestore();

  await assertFails(getDoc(
    doc(db, "schools/school-1/classes/class-private/pupils/pupil-2")
  ));
  await assertFails(setDoc(
    doc(db, "schools/school-1/classes/class-private/pupils/pupil-2"),
    {
      name: "محاولة غير مصرح بها",
      createdBy: "teacher-3",
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp()
    }
  ));
});
