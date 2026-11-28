// ==========================================
// نظام إدارة وتحليل نتائج الطلاب (تطبيق ويب تفاعلي)
// التكليف الثالث: دمج الواجهة مع المحرك البرمجي
// ==========================================

// ===== 1) هيكلة بيانات الطالب + حارس الأمان (Class & Encapsulation) =====
// (نفس كلاس التكليف الثاني، واسمه هنا Student زي ما التكليف الثالث طالب)
class Student {
  // الحقول المخفية (Private Fields)
  #id;
  #name;
  #grades;
  #attendance;

  constructor(id, name, grades, attendance) {
    this.#id = id;
    this.name = name;             // بيمر على set الاسم
    this.grades = grades;         // بيمر على set الدرجات
    this.attendance = attendance; // بيمر على set الحضور
  }

  // ===== 2) دوال التحليل الأكاديمي =====

  // حساب المتوسط باستخدام reduce
  calculateAverage() {
    const total = this.#grades.reduce((sum, grade) => sum + grade, 0);
    return total / this.#grades.length;
  }

  // التقدير بالحروف باستخدام if/else
  getGrade(average) {
    if (average >= 90) {
      return "A";
    } else if (average >= 80) {
      return "B";
    } else if (average >= 70) {
      return "C";
    } else if (average >= 60) {
      return "D";
    } else if (average >= 50) {
      return "E";
    } else {
      return "F";
    }
  }

  // النتيجة النهائية: شرطين باستخدام &&
  getFinalResult() {
    if (this.calculateAverage() >= 50 && this.#attendance >= 75) {
      return "ناجح";
    } else {
      return "يحتاج مراجعة";
    }
  }

  // ===== 3) حارس الأمان: دوال set و get =====

  // رقم الجلوس (بيتولد تلقائي)
  get id() {
    return this.#id;
  }

  // الاسم
  set name(value) {
    const cleanName = String(value ?? "").trim();
    if (cleanName === "") {
      throw new Error("من فضلك اكتبي اسم الطالب.");
    }
    this.#name = cleanName;
  }

  get name() {
    return this.#name;
  }

  // الدرجات: مصفوفة 3 مواد
  set grades(values) {
    if (!Array.isArray(values) || values.length !== 3) {
      throw new Error("لازم تدخلي درجات الـ 3 مواد كلها.");
    }

    const cleanGrades = values.map((value, index) => {
      const label = `درجة المادة ${index + 1}`;

      // الحقل الفاضي
      if (value === "" || value === null || value === undefined) {
        throw new Error(`${label} فاضية، اكتبي درجة من 0 إلى 100.`);
      }

      const grade = Number(value);

      if (Number.isNaN(grade)) {
        throw new Error(`${label} لازم تكون رقم.`);
      }

      // خارج النطاق
      if (grade < 0 || grade > 100) {
        throw new Error(`${label} لازم تكون بين 0 و 100، انتي كتبتي ${grade}.`);
      }

      return grade;
    });

    this.#grades = cleanGrades;
  }

  get grades() {
    return [...this.#grades];
  }

  // نسبة الحضور
  set attendance(value) {
    if (value === "" || value === null || value === undefined) {
      throw new Error("نسبة الحضور فاضية، اكتبي نسبة من 0 إلى 100.");
    }

    const attendance = Number(value);

    if (Number.isNaN(attendance)) {
      throw new Error("نسبة الحضور لازم تكون رقم.");
    }

    if (attendance < 0 || attendance > 100) {
      throw new Error(`نسبة الحضور لازم تكون بين 0 و 100، انتي كتبتي ${attendance}.`);
    }

    this.#attendance = attendance;
  }

  get attendance() {
    return this.#attendance;
  }
}

// ===== 4) سلة حفظ الطلاب ومتغيرات الشاشة =====
// الطلاب الأربعة دول من التكليف الثاني، بنفس الأسماء والدرجات والحضور
const studentsList = [
  new Student(101, "أحمد", [90, 85, 95], 90),
  new Student(102, "سارة", [70, 65, 75], 80),
  new Student(103, "عمر", [45, 43, 48], 85),
  new Student(104, "منى", [49, 44, 46], 70),
];

// رقم الجلوس بيكمل تلقائيًا بعد آخر طالب في القائمة
let nextId =
  studentsList.length > 0 ? studentsList[studentsList.length - 1].id + 1 : 101;

// الإمساك بعناصر الشاشة باستخدام getElementById
const nameInput = document.getElementById("studentName");
const grade1Input = document.getElementById("grade1");
const grade2Input = document.getElementById("grade2");
const grade3Input = document.getElementById("grade3");
const attendanceInput = document.getElementById("attendance");

const addStudentBtn = document.getElementById("addStudentBtn");
const mercyBtn = document.getElementById("mercyBtn");

const errorBox = document.getElementById("errorBox");
const studentsBox = document.getElementById("studentsBox");
const reportBox = document.getElementById("reportBox");
const studentsCount = document.getElementById("studentsCount");

// ===== 5) دوال مساعدة للعرض =====
function showError(message) {
  errorBox.textContent = message;
  errorBox.classList.remove("d-none");
}

function hideError() {
  errorBox.textContent = "";
  errorBox.classList.add("d-none");
}

function clearInputs() {
  nameInput.value = "";
  grade1Input.value = "";
  grade2Input.value = "";
  grade3Input.value = "";
  attendanceInput.value = "";
  nameInput.focus();
}

// عرض قائمة الطلاب على الشاشة
function renderStudents() {
  studentsCount.textContent = studentsList.length;

  if (studentsList.length === 0) {
    studentsBox.innerHTML = `<span class="report-empty">لسه مفيش طلاب متسجلين.</span>`;
    return;
  }

  studentsBox.innerHTML = studentsList
    .map((student) => {
      const average = student.calculateAverage();
      const resultClass =
        student.getFinalResult() === "ناجح" ? "badge-result-pass" : "badge-result-fail";

      return `
        <div class="student-row">
          <div>
            <div class="student-name">${student.id} - ${student.name}</div>
            <div class="student-meta">
              <span>المتوسط: ${average.toFixed(2)}</span>
              <span>التقدير: ${student.getGrade(average)}</span>
              <span>الحضور: ${student.attendance}%</span>
            </div>
          </div>
          <span class="badge ${resultClass}">${student.getFinalResult()}</span>
        </div>
      `;
    })
    .join("");
}

// ===== 6) إضافة طالب (DOM & Try/Catch) =====
addStudentBtn.onclick = function () {
  hideError();

  try {
    const student = new Student(
      nextId,
      nameInput.value,
      [grade1Input.value, grade2Input.value, grade3Input.value],
      attendanceInput.value
    );

    studentsList.push(student);
    nextId++;

    renderStudents();
    clearInputs();

    // التقرير القديم بقى مش مطابق للبيانات الجديدة
    reportBox.innerHTML = `<span class="report-empty">اضغطي "تفعيل لجنة الرأفة" لعرض التقرير الجديد.</span>`;
  } catch (error) {
    // الخطأ بيظهر على الشاشة في الصندوق الأحمر، مش في الكونسول
    showError(error.message);
  }
};

// ===== 7) لجنة الرأفة (Array Methods & Template Literals) =====
mercyBtn.onclick = function () {
  hideError();

  // الاستخراج: filter للطلاب اللي متوسطهم من 40 إلى 49
  const strugglingStudents = studentsList.filter((student) => {
    const average = student.calculateAverage();
    return average >= 40 && average < 50;
  });

  // المعالجة: map لإضافة 5 درجات رأفة لمتوسط كل متعثر
  const leniencyStudents = strugglingStudents.map((student) => {
    const oldAverage = student.calculateAverage();
    return {
      id: student.id,
      name: student.name,
      oldAverage: Number(oldAverage.toFixed(2)),
      newAverage: Number((oldAverage + 5).toFixed(2)),
    };
  });

  // التحليل: reduce لجمع المتوسطات الجديدة بعد التعديل
  const totalNewAverages = leniencyStudents.reduce(
    (sum, student) => sum + student.newAverage,
    0
  );

  // متوسط الرأفة مع "درع الحماية" من القسمة على صفر
  let leniencyAverage = 0;
  if (leniencyStudents.length > 0) {
    leniencyAverage = totalNewAverages / leniencyStudents.length;
  }

  // الطباعة على الشاشة بقوالب النصوص
  if (leniencyStudents.length === 0) {
    reportBox.innerHTML = `
      <div class="report-summary">
        <div class="row-line"><span>عدد الطلاب المتعثرين</span><span class="report-value">0</span></div>
        <div class="row-line"><span>المتوسط العام بعد الرأفة</span><span class="report-value">0.00</span></div>
      </div>
      <p class="mt-2 mb-0 report-empty">مفيش طلاب متوسطهم بين 40 و 49، فمفيش رأفة تتفعّل.</p>
    `;
    return;
  }

  const studentsReport = leniencyStudents
    .map(
      (student) => `
        <li>
          ${student.id} - ${student.name} :
          من ${student.oldAverage.toFixed(2)} إلى ${student.newAverage.toFixed(2)}
        </li>
      `
    )
    .join("");

  reportBox.innerHTML = `
    <div class="report-summary mb-3">
      <div class="row-line">
        <span>عدد الطلاب المتعثرين</span>
        <span class="report-value">${leniencyStudents.length}</span>
      </div>
      <div class="row-line">
        <span>المتوسط العام بعد الرأفة</span>
        <span class="report-value">${leniencyAverage.toFixed(2)}</span>
      </div>
    </div>
    <strong>أسماء الطلاب المتعثرين بعد إضافة 5 درجات رأفة:</strong>
    <ul class="report-list">${studentsReport}</ul>
  `;
};

// العرض الأول عند فتح الصفحة
renderStudents();

