(() => {
  const root = document.querySelector("[data-questionnaire]");
  if (!root) return;

  const topicList = root.querySelector("[data-questionnaire-topics]");
  const questionList = root.querySelector("[data-questionnaire-questions]");
  const answerPanel = root.querySelector("[data-questionnaire-result]");
  const answerTopic = root.querySelector("[data-questionnaire-topic]");
  const answerHeading = root.querySelector("[data-questionnaire-heading]");
  const answerCopy = root.querySelector("[data-questionnaire-copy]");
  const answerLink = root.querySelector("[data-questionnaire-link]");

  const topics = [
    {
      id: "admissions",
      label: "Admissions",
      questions: [
        {
          question: "Which grades are open now?",
          heading: "Classes currently run through Grade 8",
          answer: "The school currently operates through Grade 8. Contact admissions for the latest information about joining.",
          href: "#admissions-contact",
          link: "Contact the admissions team",
        },
        {
          question: "What is planned for higher grades?",
          heading: "A phased plan for higher grades",
          answer: "Admissions for Grades 9 and 11 are planned for 2027. Grades 10 and 12 are planned for the 2028–2029 session.",
          href: "about.html",
          link: "Read about the school",
        },
        {
          question: "Where can I ask about fees or the process?",
          heading: "Ask admissions directly",
          answer: "The admissions team can answer questions about fees, eligibility, documents and the current process.",
          href: "#admissions-contact",
          link: "Call or email admissions",
        },
      ],
    },
    {
      id: "academics",
      label: "Academics",
      questions: [
        {
          question: "Which curriculum and books are used?",
          heading: "CBSE guidelines and school books",
          answer: "The school follows CBSE guidelines and uses its own school books. Classes currently run through Grade 8.",
          href: "academics.html",
          link: "Explore academics",
        },
        {
          question: "What do students explore beyond core lessons?",
          heading: "Learning for life",
          answer: "From Grade 1, students explore Soul Science and Financial Literacy. The school also has dedicated personality-development sessions focused on everyday values, communication and public speaking.",
          href: "academics.html",
          link: "See the academic approach",
        },
        {
          question: "How do robotics lessons work?",
          heading: "Ideas made practical",
          answer: "Junior lessons use clear models such as input-process-output, while older students progress to coding such as MicroPython. Every topic includes practical work, helping students explore how machines and robots function.",
          href: "academics.html",
          link: "Explore academics",
        },
        {
          question: "What else shapes the school day?",
          heading: "A considered mix of learning",
          answer: "Alongside academic periods, students have a daily sports hour and activity periods that include areas such as dance, music, ICT, robotics, Soul Science, Financial Literacy, personality development and CCA.",
          href: "student-life.html",
          link: "Explore sports and activities",
        },
      ],
    },
    {
      id: "facilities",
      label: "Facilities",
      questions: [
        {
          question: "What supports learning in classrooms?",
          heading: "Classrooms designed for lessons",
          answer: "Classrooms have air conditioning, smart boards and UPS systems. Generators are available on campus, and teachers use presentations to support their lessons.",
          href: "campus.html",
          link: "Explore school facilities",
        },
        {
          question: "Which learning and activity spaces are there?",
          heading: "Spaces for different kinds of learning",
          answer: "The campus includes robotics and composite science labs, music and dance rooms, a sports room, courts, a large playing ground and an amphitheatre.",
          href: "campus.html",
          link: "View campus spaces",
        },
        {
          question: "Can students have meals at school?",
          heading: "Breakfast and lunch on campus",
          answer: "A student mess is available for students who wish to have breakfast and lunch at school.",
          href: "campus.html",
          link: "See campus facilities",
        },
      ],
    },
    {
      id: "sports",
      label: "Sports",
      questions: [
        {
          question: "How does the daily sports hour work?",
          heading: "Powerplay, every school day",
          answer: "Students from Grades 1 to 8 choose one sport in the morning and play it during a dedicated one-hour Powerplay, guided by professional coaches from sports academies in Sambalpur.",
          href: "student-life.html",
          link: "Explore sports and activities",
        },
        {
          question: "Which sports can students choose?",
          heading: "A varied choice of sports",
          answer: "The current choices include karate, skating, badminton, cricket, basketball and football.",
          href: "student-life.html",
          link: "See sports and activities",
        },
        {
          question: "What outdoor sports spaces are on campus?",
          heading: "Room to play and gather",
          answer: "Outdoor spaces include basketball, handball and pickleball courts, a large playing ground and an amphitheatre. A sports complex is also part of the school's plans for next year.",
          href: "campus.html",
          link: "Explore campus facilities",
        },
      ],
    },
    {
      id: "trips",
      label: "Trips & events",
      questions: [
        {
          question: "What kinds of trips are part of school life?",
          heading: "Learning beyond the campus",
          answer: "Students have visited a gaushala in Sambalpur. A visit to the Sambalpur Zoo and an Ooty trip for senior students are among the ideas being planned.",
          href: "student-life.html",
          link: "Explore school life",
        },
        {
          question: "Are events held at school?",
          heading: "School events and activities",
          answer: "Events are held at the school, alongside sports and activity periods during the school day.",
          href: "student-life.html",
          link: "Explore sports and activities",
        },
      ],
    },
    {
      id: "people",
      label: "Leadership",
      questions: [
        {
          question: "Who leads the school?",
          heading: "School leadership",
          answer: "Nutan Gawde is the Principal, Manoj Badhei is the Vice Principal, and Kamakhya Singh is the Academic Coordinator.",
          href: "leadership.html",
          link: "View leadership and team",
        },
        {
          question: "Where can I find the teaching team?",
          heading: "Leadership and teaching team",
          answer: "The Leadership page introduces the school leadership and teaching team.",
          href: "leadership.html",
          link: "Visit the Leadership page",
        },
      ],
    },
    {
      id: "contact",
      label: "Contact",
      questions: [
        {
          question: "Where is the school located?",
          heading: "By Canal Road in Sambalpur",
          answer: "Birla Open Minds International School is on Canal Road, Bhalubahal, Sason, Sambalpur, Odisha.",
          href: "contact.html",
          link: "View location and contact details",
        },
        {
          question: "How can I contact the school?",
          heading: "Phone and admissions email",
          answer: "Call +91 83199 21338 or +91-9403891131, or email admissions.sambalpur@birlaopenminds.com.",
          href: "contact.html",
          link: "See contact details",
        },
      ],
    },
    {
      id: "reviews",
      label: "Reviews",
      questions: [
        {
          question: "Where can I read or leave a review?",
          heading: "Reviews on Google",
          answer: "Open the Reviews page to visit the school's Google review profile.",
          href: "reviews.html",
          link: "Go to Reviews",
        },
      ],
    },
  ];

  const activeTopicId = "admissions";

  function clearAnswer() {
    answerPanel.hidden = true;
  }

  function createButton(className, label, index) {
    const button = document.createElement("button");
    button.type = "button";
    button.className = className;

    const number = document.createElement("span");
    number.className = className.includes("topic")
      ? "questionnaire-topic-index"
      : "questionnaire-question-index";
    number.setAttribute("aria-hidden", "true");
    number.textContent = String(index + 1).padStart(2, "0");

    const text = document.createElement("span");
    text.textContent = label;

    button.append(number, text);
    return button;
  }

  function showAnswer(topic, item, selectedButton, questionButtons) {
    questionButtons.forEach((button) => {
      button.setAttribute("aria-pressed", String(button === selectedButton));
    });

    answerTopic.textContent = topic.label;
    answerHeading.textContent = item.heading;
    answerCopy.textContent = item.answer;
    answerLink.href = item.href;
    answerLink.textContent = item.link;
    answerPanel.hidden = false;
    window.BomisHaptics?.confirm();
  }

  function selectTopic(topic) {
    clearAnswer();

    Array.from(topicList.children).forEach((button) => {
      button.setAttribute("aria-pressed", String(button.dataset.topicId === topic.id));
    });

    questionList.setAttribute("aria-label", topic.label + " questions");
    questionList.replaceChildren();

    const questionButtons = topic.questions.map((item, index) => {
      const button = createButton("questionnaire-question-button", item.question, index);
      button.setAttribute("aria-pressed", "false");
      button.addEventListener("click", () => {
        showAnswer(topic, item, button, questionButtons);
      });
      return button;
    });

    questionList.append(...questionButtons);
  }

  topics.forEach((topic, index) => {
    const button = createButton("questionnaire-topic-button", topic.label, index);
    button.dataset.topicId = topic.id;
    button.setAttribute("aria-pressed", "false");
    button.addEventListener("click", () => selectTopic(topic));
    topicList.append(button);
  });

  const initialTopic = topics.find((topic) => topic.id === activeTopicId);
  if (initialTopic) selectTopic(initialTopic);
})();