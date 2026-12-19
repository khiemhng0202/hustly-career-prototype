// Read from the rendered Teams list, 2026-12-17. No credentials captured.
const extraTeams = [
  ["BeyondBorders", "More than code. Built for impact"],
  ["The Nexus", "Go Beyond"],
  [
    "Lê Công's team",
    "Industrial University of Ho Chi Minh City - IUH · Engineering, Systems Engineering",
  ],
  [
    "Ngô's team",
    "VNUHN University of Engineering and Technology - UET · Engineering, Civil Engineering",
  ],
  [
    "Như's team",
    "Ho Chi Minh City University of Technology and Education - HCMUTE · Education, Learning Experience, Education Management",
  ],
  [
    "AIWA team",
    "Posts and Telecommunications Institute of Technology - PTIT2 · Technology, Mobile Development, Full Stack Development, Artificial Intelligence",
  ],
  [
    "Nguyễn Ngọc's team",
    "VNUHN International School - VNU-IS · Technology, Cybersecurity",
  ],
  [
    "Nguyễn Hoàng's team",
    "Foreign Trade University - FTU · Business, Entrepreneurship, Startup Strategy",
  ],
  [
    "Huỳnh's team",
    "Others · Technology, Software Development, Web Development, Frontend Development",
  ],
  [
    "Đinh Ngọc's team",
    "Academy of Finance - AOF · Finance, Financial Analysis",
  ],
  [
    "ReverseEvolution",
    "Hanoi University of Business and Technology - HUBT · Technology, Software Development, Web Development, Backend Development, Artificial Intelligence",
  ],
  ["The second star", "To infinity... and beyond"],
  [
    "Phạm's team",
    "Others · Media & Communications, Content Creation, Social Media, Digital Media",
  ],
  [
    "Thanh Hương's team",
    "Hanoi University - HANU · Finance, Corporate Finance",
  ],
  ["noname", "expectation"],
  [
    "Vũ's team",
    "National Economics University - NEU · Business, Entrepreneurship, Startup Strategy, Project Management, Product Management",
  ],
  [
    "Nguyễn's team",
    "VNU-HCM University of Science - HCMUS · Technology, Software Development, Web Development, Frontend Development",
  ],
  [
    "Phạm's team #1",
    "Foreign Trade University - FTU · Business, International Business",
  ],
  [
    "Đào's team",
    "Foreign Trade University - FTU · Business, Entrepreneurship, Startup Strategy, Business Strategy, Business Development, Product Management",
  ],
  [
    "Next404",
    "Our next big milestone is just ahead, let's stay focused and keep building momentum",
  ],
  ["Mai lên đá chính", "Đá tiếp hay nghỉ đây ?"],
  ["3 Đôi Thông", "1 cây làm chẳng nên non, 3 cây chụm lại cuốn gói đi về."],
  ["AI United", "Code chưa chạy thông, thề không thành Phật"],
  ["SPARKLAB", "From a Spark to a Solution"],
  ["HUBER III", "Small Team, Big Idea"],
  ["Gehihigipiticlixi", "Kẻ mạnh không bao giờ sợ kẻ yếu"],
  ["gia lô", "gia văn lô"],
  ["AntiTruongL", "One Team, One Goal"],
  ["Tam Thái Tử", "Small team, loud ideas"],
  ["Novox", "Outsmart the Night, Ship the Future"],
  ["HaiHai", "Think Beyond. Build Beyond."],
  ["TriLojex", "Hahaha"],
  ["Ô3", "Ozone is good for human"],
  ["TamCaTrênSamba", "Play Hard, Work Hard"],
  ["Đến là đón 2", "Đụng là chạm 2"],
  ["Bé Xuân Mai", "Lon ton"],
  ["Khoa's team", "Agents build all - The bomboclat"],
  ["Hút nêu hờ mu", "cổ điển, tôn trọng"],
  ["TechIn Bank", "Know Who’s in Control"],
  ["Khát Vọng Chiến Thắng", "Làm Đến Chết"],
  ["Go Tech", "Go Make Idea into Tech."],
  ["VUILACHINH", "Vui là chính"],
  ["Kickoff", "intop"],
  ["BlueKode", "newbie, but beat me."],
  ["𝗵𝘂𝘀𝘁𝗹e06", "say less, convince more"],
  ["little Kinghts", "Tinh thần trẻ, công nghệ tiên phong"],
  ["Random", "Everything is coincidence"],
  ["Oops!", "to be continued…"],
  ["Heaven 4 da Gifted", "Ftu with us"],
];
export function applySurveyData(data) {
  for (let j = 0; j < extraTeams.length; j++) {
    const index = j + 24,
      id = "team-" + index;
    if (data.teams.some((t) => t.id === id)) continue;
    const [name, slogan] = extraTeams[j];
    const open =
      index === 24 || index === 25 ? 1 : index >= 26 && index <= 42 ? 2 : 0;
    data.teams.push({
      id,
      name,
      slogan,
      members: 3 - open,
      capacity: 3,
      registered: index < 25 || index >= 43,
    });
  }
  const images = {
    0: "image_mxdf5dmfda5a-950555360_1918017205854522_9169761947734390678_n__1_.png",
    3: "image_mxkd3a11c642-download__9_.jpg",
    4: "image_mxk91mry42bd-IMG_7341.jpg",
    6: "image_mxg8cutk330c-Gemini_Generated_Image_g9utn6g9utn6g9ut.jpg",
    15: "image_mxfqfmw87780-30b520876301164d400e425a5562d484.jpg",
    17: "image_mx8mcrip438a-IMG_8465.jpg",
    18: "image_mx7n02ik3477-1796307306877_image.png",
    19: "image_mxl5gqjw25a3-v5nh2sx1atqc1.jpg",
    20: "image_mxhevdhb2ece-fb934073-508d-4e42-a128-857ebd6304b1.jpg",
    21: "image_mx467akee827-Avartar_HCMUS_30.png",
    22: "image_mx3knvcx391a-484999540_28885565377756657_8353116417722390895_n.png",
    29: "image_mxeepfh6addf-inbound5569238389406369668.webp",
    44: "image_mxkcaexg9086-ai-gonna-replace-us.jpg",
    46: "image_mxj4kbm76534-logo_hack_hustly.png",
    47: "image_mxj475u29264-HACK_HUSLY.png",
    49: "image_mxhgo2ie53b0-leehau.jpg",
  };
  for (const [index, file] of Object.entries(images)) {
    const team = data.teams.find((t) => t.id === "team-" + index);
    if (team) team.image = "/assets/" + file;
  }
  const qa = data.projects.find(
    (p) => p.id === "f9cbe8f5-6736-448b-a466-53db30f2fb1c",
  );
  if (qa) {
    qa.createdAt ??= "2026-12-16T22:16:00+07:00";
    qa.views ??= 56;
  }
  for (const project of data.projects) {
    project.questions ??= [];
    project.gallery ??= [];
    project.milestones ??= [];
  }
  const knownMembers = {
    0: [
      { name: "Đặng Thanh Hằng", role: "Captain" },
      { name: "Khiem Hoang" },
      { name: "Hữu Thành Nguyễn" },
    ],
    1: [{ name: "Anh Hồng", role: "Lead" }, { name: "Thùy Dương Trần" }],
    2: [{ name: "Hồng Anh Nguyễn", role: "Lead" }, { name: "Anh Nguyễn Hồng" }],
  };
  for (const [index, members] of Object.entries(knownMembers)) {
    const team = data.teams.find((t) => t.id === "team-" + index);
    if (team) team.memberList = members;
  }
  for (const [index, lookingFor] of [
    [39, ["Creativity"]],
    [40, ["Pitching", "Product Thinking", "Creativity"]],
    [41, ["Decision Making"]],
    [42, ["Coding", "Strategic Thinking", "Time Management"]],
  ]) {
    const team = data.teams.find((t) => t.id === "team-" + index);
    if (team) team.lookingFor = lookingFor;
  }
  data.savedTeams ??= [];
  data.schemaVersion = 2;
  return data;
}
