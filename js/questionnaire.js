(() => {
  const form = document.querySelector("[data-questionnaire-form]");

  if (!form) {
    return;
  }

  const topicSelect = form.querySelector("#questionnaire-topic");
  const questionSelect = form.querySelector("#questionnaire-question");
  const resultPanel = document.querySelector("[data-questionnaire-result]");
  const resultTopic = resultPanel.querySelector("[data-questionnaire-topic]");
  const resultHeading = resultPanel.querySelector("[data-questionnaire-heading]");
  const resultCopy = resultPanel.querySelector("[data-questionnaire-copy]");
  const resultLink = resultPanel.querySelector("[data-questionnaire-link]");

  const topics = {
    admissions: {
      label: "Admissions",
      questions: [
        {
          id: "current-classes",
          question: "Which grades are currently running?",
          heading: "Classes currently run through Grade 8",
          answer: "The school currently operates through Grade 8.",
          href: "academics.html",
          link: "See current academic information",
        },
        {
          id: "future-grade-plans",
          question: "When are admissions planned for Grades 9 and 11?",
          heading: "Planned senior-grade timeline",
          answer:
            "The school currently operates through Grade 8. Admissions for Grades 9 and 11 are planned to open in 2027; Grades 10 and 12 are planned for the 2028–2029 session.",
          href: "about.html",
          link: "See the grade roadmap",
        },
        {
          id: "admissions-contact",
          question: "How can I contact admissions?",
          heading: "Contact admissions",
          answer:
            "Call +91 83199 21338 or +91-9403891131, or email admissions.sambalpur@birlaopenminds.com.",
          href: "#admissions-contact",
          link: "View admissions contact details",
        },
        {
          id: "admissions-details",
          question: "Where can I ask about fees, documents, or eligibility?",
          heading: "Ask admissions directly",
          answer:
            "Call or email admissions with questions about fees, eligibility, required documents, or timelines.",
          href: "#admissions-contact",
          link: "Contact admissions",
        },
      ],
    },
    academics: {
      label: "Academics and classes",
      questions: [
        {
          id: "curriculum",
          question: "Which curriculum does the school follow?",
          heading: "CBSE guidelines",
          answer: "The school follows CBSE guidelines.",
          href: "academics.html",
          link: "Explore academics",
        },
        {
          id: "current-classes",
          question: "Which grades are currently running?",
          heading: "Classes currently run through Grade 8",
          answer: "The school currently operates through Grade 8.",
          href: "academics.html",
          link: "See current academic information",
        },
        {
          id: "school-books",
          question: "Which books does the school use?",
          heading: "School books",
          answer: "The school uses its own school books.",
          href: "academics.html",
          link: "Explore academics",
        },
      ],
    },
    facilities: {
      label: "Facilities and meals",
      questions: [
        {
          id: "campus-facilities",
          question: "Which learning spaces and facilities are available?",
          heading: "Learning and campus spaces",
          answer:
            "Facilities include air-conditioned smart classrooms, robotics and composite science labs, dedicated spaces for music and dance, sports equipment, a pickleball and sports court, and a student mess.",
          href: "campus.html",
          link: "Explore school facilities",
        },
        {
          id: "classroom-technology",
          question: "What supports learning in the classrooms?",
          heading: "Classroom technology and power backup",
          answer:
            "Classrooms are air-conditioned and have smart boards and UPS systems to support lessons through power interruptions. Generators are available, and every teacher uses presentation slides to make concepts easier to follow.",
          href: "campus.html",
          link: "Explore classroom facilities",
        },
        {
          id: "music-sports-rooms",
          question: "What is available for music, dance and sport?",
          heading: "Music, dance and sports facilities",
          answer:
            "The campus has dedicated spaces for music and dance, an indoor sports room, and outdoor courts and playing grounds for a range of activities.",
          href: "campus.html",
          link: "Explore activity spaces",
        },
        {
          id: "student-meals",
          question: "What meals can students have at school?",
          heading: "Breakfast and lunch",
          answer:
            "The school has a mess for students who want breakfast and lunch at school.",
          href: "campus.html",
          link: "See campus facilities",
        },
      ],
    },
    sports: {
      label: "Sports, activities and trips",
      questions: [
        {
          id: "daily-sports",
          question: "How much sports time is set aside each day?",
          heading: "A dedicated sports hour each day",
          answer:
            "Students have one dedicated hour for sports every day, guided by professional coaches.",
          href: "student-life.html",
          link: "Explore sports and activities",
        },
        {
          id: "sports-court",
          question: "Which sports court is on campus?",
          heading: "Pickleball and sports court",
          answer: "The campus has a pickleball and sports court.",
          href: "campus.html",
          link: "See campus facilities",
        },
        {
          id: "field-trips",
          question: "Which field trips have happened or are being considered?",
          heading: "A past visit and possible trips",
          answer:
            "Students have visited a gaushala in Sambalpur. A possible Sambalpur Zoo visit and a December trip to Ooty for senior students are still being explored.",
          href: "student-life.html#school-trips",
          link: "Explore field trips",
        },
        {
          id: "school-events",
          question: "Are events held at the school?",
          heading: "Events at school",
          answer: "Events are held at the school.",
          href: "student-life.html",
          link: "Explore sports and activities",
        },
      ],
    },
    people: {
      label: "Leadership and teachers",
      questions: [
        {
          id: "school-leadership",
          question: "Who are the school leaders?",
          heading: "School leadership",
          answer:
            "Nutan Gawde is Principal, Manoj Badhei is Vice Principal, and Kamakhya Singh is Academic Coordinator.",
          href: "leadership.html",
          link: "Meet school leadership and teachers",
        },
        {
          id: "teaching-team",
          question: "Where can I find teaching-team details?",
          heading: "Leadership and teaching team",
          answer:
            "The Leadership page introduces the school leaders and some members of the teaching team.",
          href: "leadership.html",
          link: "View the Leadership page",
        },
      ],
    },
    location: {
      label: "Location and contact",
      questions: [
        {
          id: "school-location",
          question: "Where is the school located?",
          heading: "Canal Road, Sambalpur",
          answer:
            "Birla Open Minds International School is located by Canal Road, Bhalubahal, Sason, Sambalpur, Odisha.",
          href: "contact.html",
          link: "View contact and location details",
        },
        {
          id: "school-contact",
          question: "How can I contact the school?",
          heading: "Phone and email",
          answer:
            "Call +91 83199 21338 or +91-9403891131, or email admissions.sambalpur@birlaopenminds.com.",
          href: "contact.html",
          link: "View contact details",
        },
      ],
    },
  };

  function clearResult() {
    resultPanel.hidden = true;
  }

  topicSelect.addEventListener("change", () => {
    const topic = topics[topicSelect.value];

    questionSelect.replaceChildren(new Option("Choose a question", ""));
    questionSelect.disabled = !topic;
    clearResult();

    if (!topic) {
      return;
    }

    topic.questions.forEach((item) => {
      const option = new Option(item.question, item.id);
      questionSelect.add(option);
    });
  });

  questionSelect.addEventListener("change", clearResult);

  form.addEventListener("submit", (event) => {
    event.preventDefault();

    const topic = topics[topicSelect.value];
    const answer = topic?.questions.find(
      (item) => item.id === questionSelect.value,
    );

    if (!answer) {
      clearResult();
      return;
    }

    resultTopic.textContent = topic.label;
    resultHeading.textContent = answer.heading;
    resultCopy.textContent = answer.answer;
    resultLink.href = answer.href;
    resultLink.textContent = answer.link;
    resultPanel.hidden = false;
    window.BomisHaptics?.confirm();
  });
})();


