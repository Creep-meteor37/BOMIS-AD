(() => {
  const facts = [
    { category: "School story", text: "Birla Open Minds International School, Sambalpur opened on 23 March 2026. This is its first session.", href: "about.html", label: "About the school" },
    { category: "School story", text: "The school is a Birla Open Minds franchise under the Aditya Education Society, with a vision for quality education in Sambalpur.", href: "about.html", label: "Read the school’s story" },
    { category: "Academics", text: "Classes currently run through Grade 8, and the school follows CBSE guidelines.", href: "academics.html", label: "Explore academics" },
    { category: "Academics", text: "The school uses its own books alongside its academic programme.", href: "academics.html", label: "Explore academics" },
    { category: "Academics", text: "From Grade 1, Soul Science and Financial Literacy introduce ideas connected to wellbeing and everyday life.", href: "academics.html", label: "Explore academics" },
    { category: "Academics", text: "Robotics learning combines concepts with practical activities so students can understand ideas through experience.", href: "academics.html", label: "Explore robotics" },
    { category: "Academics", text: "A separate personality development class focuses on simple values for everyday life.", href: "academics.html", label: "Explore learning" },
    { category: "Communication", text: "Students have classes in public speaking and communication.", href: "academics.html", label: "Explore academics" },
    { category: "Facilities", text: "Classrooms have air-conditioning and smart boards, with UPS systems and generators for power backup.", href: "campus.html", label: "Explore facilities" },
    { category: "Facilities", text: "The campus includes robotics and composite science labs, along with spaces for music and dance.", href: "campus.html", label: "Explore facilities" },
    { category: "Facilities", text: "The campus has basketball, handball and pickleball courts, a large ground and an amphitheatre.", href: "campus.html", label: "Explore campus spaces" },
    { category: "Campus life", text: "A student mess is available for breakfast and lunch at school.", href: "campus.html", label: "Explore facilities" },
    { category: "Sports", text: "Students in Grades 1–8 choose one sport for the daily one-hour Powerplay.", href: "student-life.html", label: "Explore sports and activities" },
    { category: "Sports", text: "Powerplay choices include karate, skating, badminton, cricket, basketball and football, guided by professional coaches.", href: "student-life.html", label: "Explore sports and activities" },
    { category: "School trips", text: "Students have visited a gaushala in Sambalpur. Visits to the zoo and Kolkata have been discussed as possible trips.", href: "student-life.html#school-trips", label: "Explore school trips" },
    { category: "Location", text: "The school is by Canal Road in Bhalubahal, Sason, Sambalpur, Odisha.", href: "contact.html", label: "View location and contact" }
  ];

  let bag = [];
  let previous = -1;

  const refillBag = () => {
    bag = facts.map((_, index) => index);
    for (let index = bag.length - 1; index > 0; index -= 1) {
      const swapIndex = Math.floor(Math.random() * (index + 1));
      [bag[index], bag[swapIndex]] = [bag[swapIndex], bag[index]];
    }
    if (bag.length > 1 && bag[bag.length - 1] === previous) {
      [bag[0], bag[bag.length - 1]] = [bag[bag.length - 1], bag[0]];
    }
  };

  const drawFact = () => {
    if (!bag.length) refillBag();
    const fact = facts[bag.pop()];
    previous = facts.indexOf(fact);
    return fact;
  };

  const capsuleButton = document.querySelector("[data-capsule-open]");
  const capsule = document.querySelector("[data-capsule-result]");
  const category = capsule?.querySelector("[data-capsule-category]");
  const copy = capsule?.querySelector("[data-capsule-fact]");
  const link = capsule?.querySelector("[data-capsule-link]");

  if (capsuleButton && capsule && category && copy && link) {
    capsuleButton.addEventListener("click", () => {
      const fact = drawFact();
      category.textContent = fact.category;
      category.hidden = false;
      copy.textContent = fact.text;
      link.href = fact.href;
      link.textContent = `${fact.label} →`;
      link.hidden = false;
      capsule.classList.remove("is-open");
      requestAnimationFrame(() => capsule.classList.add("is-open"));
      window.BomisHaptics?.tap();
    });
  }

  const choices = [...document.querySelectorAll("[data-trail-choice]")];
  const buildTrail = document.querySelector("[data-trail-build]");
  const trailOutput = document.querySelector("[data-trail-output]");
  const trailStatus = document.querySelector("[data-trail-status]");

  const trails = {
    learn: [
      { label: "Soul Science, Financial Literacy and Robotics", href: "academics.html" },
      { label: "Classrooms, labs and learning spaces", href: "campus.html" }
    ],
    move: [
      { label: "Powerplay and the six sport choices", href: "student-life.html" },
      { label: "Sports court and campus facilities", href: "campus.html" }
    ],
    creative: [
      { label: "Activity periods and learning", href: "academics.html" },
      { label: "Music and dance spaces", href: "campus.html" }
    ],
    spaces: [
      { label: "Explore classrooms, labs and shared spaces", href: "campus.html" },
      { label: "Browse campus photographs", href: "gallery.html" }
    ],
    trips: [
      { label: "Read about the gaushala visit and trips being explored", href: "student-life.html#school-trips" }
    ],
    people: [
      { label: "Read the school's story and vision", href: "about.html" },
      { label: "Meet school leadership", href: "leadership.html" },
      { label: "Ask admissions a question", href: "admissions.html" }
    ]
  };

  choices.forEach((button) => {
    button.addEventListener("click", () => {
      const selected = button.getAttribute("aria-pressed") !== "true";
      button.setAttribute("aria-pressed", String(selected));
      trailOutput?.replaceChildren();

      if (trailStatus) {
        const selectedCount = choices.filter(
          (choice) => choice.getAttribute("aria-pressed") === "true",
        ).length;
        trailStatus.textContent = selectedCount
          ? `${selectedCount} topic${selectedCount === 1 ? "" : "s"} selected. Build your website route to see the matching pages.`
          : "Choose at least one topic to create a website route.";
      }
    });
  });

  if (buildTrail && trailOutput && trailStatus) {
    buildTrail.addEventListener("click", () => {
      const selected = choices
        .filter((button) => button.getAttribute("aria-pressed") === "true")
        .flatMap((button) => trails[button.dataset.trailChoice] || []);

      if (!selected.length) {
        trailStatus.textContent = "Choose at least one topic to create a website route.";
        trailOutput.replaceChildren();
        return;
      }

      const stopsByDestination = new Map();
      selected.forEach((item) => {
        const existingStop = stopsByDestination.get(item.href);
        if (existingStop) {
          if (!existingStop.labels.includes(item.label)) {
            existingStop.labels.push(item.label);
          }
          return;
        }

        stopsByDestination.set(item.href, {
          href: item.href,
          labels: [item.label],
        });
      });

      const stops = [...stopsByDestination.values()];
      trailOutput.replaceChildren(...stops.map((item, index) => {
        const listItem = document.createElement("li");
        const anchor = document.createElement("a");
        anchor.href = item.href;
        anchor.textContent = item.labels[0];
        listItem.value = index + 1;
        listItem.append(anchor);

        if (item.labels.length > 1) {
          const context = document.createElement("span");
          context.className = "trail-output-context";
          context.textContent = `Also covers: ${item.labels.slice(1).join("; ")}`;
          listItem.append(context);
        }

        return listItem;
      }));
      trailStatus.textContent = `Your website route is ready with ${stops.length} links.`;
      window.BomisHaptics?.confirm();
    });
  }

})();
