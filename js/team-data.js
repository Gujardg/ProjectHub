/* ============================================================================
   PROJECTHUB - Team Members Data
   ============================================================================
   Option 1: Edit the objects below with your team member details & image URLs.
   Option 2: Add/manage team members directly from Admin Dashboard -> Team
             Management (stored in the Supabase `team_members` table).
   ============================================================================ */

const teamMembersData = [
  {
    imageUrl: "assets/team/shubham-shinde.jpg",
    name: "Shubham Shinde",
    designation: "FDE Engg",
    skills: ["Python", "R", "Data Modeling", "SQL", "Microsoft PowerPoint", "Microsoft Power BI"]
  },
  {
    imageUrl: "",
    name: "Ayush Thokal",
    designation: "Application Developer",
    skills: ["XML", "JS", "HTML", "CSS", "Firebase"]
  },
  {
    imageUrl: "assets/team/vaishnavi-yadav.jpg",
    name: "Vaishnavi Yadav",
    designation: "Web Developer",
    skills: ["HTML", "CSS", "JS", "Supabase"]
  },
  {
    imageUrl: "",
    name: "Sayali Gujar",
    designation: "Android Developer",
    skills: ["XML", "Kotlin", "JS", "HTML", "CSS", "Supabase"]
  },
  {
    imageUrl: "",
    name: "Diksha Lande",
    designation: "DevOps",
    skills: ["Deployment", "GitHub", "Git", "CMD", "Version Control"]
  }
];

function renderTeamCards(members) {
  const grid = document.getElementById("teamGrid");
  if (!grid) return;

  const { escapeHtml } = window.ProjectHub;

  grid.innerHTML = members
    .map((member, index) => {
      const hasPhoto = Boolean(member.photo_url || member.imageUrl);
      const photoUrl = member.photo_url || member.imageUrl || "";
      const name = member.name || "";
      const designation = member.designation || "";
      const skillsArray = Array.isArray(member.skills)
        ? member.skills
        : typeof member.skills === "string" && member.skills.trim()
        ? member.skills.split(",").map((s) => s.trim()).filter(Boolean)
        : [];

      return `
        <article class="team-card animated-border-card reveal">
          <div class="team-photo-placeholder ${hasPhoto ? "has-image" : ""}">
            ${
              hasPhoto
                ? `<img src="${escapeHtml(photoUrl)}" alt="${escapeHtml(name || `Team Member ${index + 1}`)}" />`
                : `<i class="fa-regular fa-user"></i>`
            }
          </div>
          <h3 class="team-name">
            ${name ? escapeHtml(name) : `<span class="empty-slot-pill">Member ${index + 1}: Name Empty</span>`}
          </h3>
          <p class="team-role">
            ${designation ? escapeHtml(designation) : `<span class="empty-slot-pill">Designation Empty</span>`}
          </p>
          <div class="team-skills">
            ${
              skillsArray.length > 0
                ? skillsArray.map((skill) => `<span class="skill-badge">${escapeHtml(skill)}</span>`).join("")
                : `<span class="empty-slot-pill">Skills Placeholder</span>`
            }
          </div>
        </article>
      `;
    })
    .join("");
}

async function initTeamSection() {
  const grid = document.getElementById("teamGrid");
  if (!grid) return;

  // Render the 5 empty placeholder cards immediately
  renderTeamCards(teamMembersData);

  // If Supabase has team members added by Admin, render those instead
  if (window.ProjectHub.supabase) {
    const { data, error } = await window.ProjectHub.supabase
      .from("team_members")
      .select("*")
      .eq("is_active", true)
      .order("display_order", { ascending: true });

    if (!error && data && data.length > 0) {
      renderTeamCards(data);
      if (typeof window.observeRevealElements === "function") {
        window.observeRevealElements();
      }
    }
  }
}

document.addEventListener("DOMContentLoaded", initTeamSection);
