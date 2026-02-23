/* ==================== CONTACT PAGE FUNCTIONS ==================== */
const teamMembers = [
  { name: 'Team Member 1', pic: './illustration/profile.png' },
  { name: 'Team Member 2', pic: './illustration/profile.png' },
  { name: 'Team Member 3', pic: './illustration/profile.png' },
  { name: 'Team Member 4', pic: './illustration/profile.png' },
  { name: 'Team Member 5', pic: './illustration/profile.png' },
  { name: 'Team Member 6', pic: './illustration/profile.png' },
  { name: 'Team Member 7', pic: './illustration/profile.png' },
  { name: 'Team Member 8', pic: './illustration/profile.png' }
];

function showMemberPopup(index) {
  const popup = document.getElementById('teamPopup');
  const overlay = document.getElementById('overlay');
  const memberPic = document.getElementById('memberPic');
  const memberName = document.getElementById('memberName');

  if (popup && overlay && memberPic && memberName) {
    memberPic.src = teamMembers[index].pic;
    memberPic.onerror = function() {
      this.src = 'https://via.placeholder.com/180?text=Team+Member';
    };
    memberName.innerText = teamMembers[index].name;
    popup.classList.add('active');
    overlay.classList.add('active');
  }
}

function closeMemberPopup() {
  const popup = document.getElementById('teamPopup');
  const overlay = document.getElementById('overlay');
  
  if (popup && overlay) {
    popup.classList.remove('active');
    overlay.classList.remove('active');
  }
}

window.showMemberPopup = showMemberPopup;
window.closeMemberPopup = closeMemberPopup;