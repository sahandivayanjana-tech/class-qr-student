document.addEventListener("DOMContentLoaded", () => {
    const titleInput = document.getElementById('post-title');
    const contentInput = document.getElementById('post-content');
    const addBtn = document.getElementById('add-post-btn');
    const postsContainer = document.getElementById('posts-container');

    // Load from local storage or use defaults
    let posts = JSON.parse(localStorage.getItem('student_posts')) || [
        {
            id: 1,
            title: "හෙට දින විශේෂ පන්තිය",
            content: "හෙට උදෑසන 8.00 ට විශේෂ ගණිත පන්තියක් පැවැත්වේ. සියලුම සිසුන් සහභාගී වන්න.",
            date: new Date().toISOString()
        },
        {
            id: 2,
            title: "QR කේතය අනිවාර්යයි",
            content: "පන්තියට පැමිණීමේදී ඔබගේ QR කේතය රැගෙන ඒම අනිවාර්ය වේ.",
            date: new Date(Date.now() - 86400000).toISOString()
        }
    ];

    function renderPosts() {
        postsContainer.innerHTML = '';
        
        if (posts.length === 0) {
            postsContainer.innerHTML = '<p style="text-align: center; color: var(--text-muted);">නිවේදන නොමැත (No posts available)</p>';
            return;
        }

        // Sort by newest first
        const sortedPosts = [...posts].sort((a, b) => new Date(b.date) - new Date(a.date));

        sortedPosts.forEach(post => {
            const dateObj = new Date(post.date);
            const dateStr = dateObj.toLocaleDateString('si-LK') + ' ' + dateObj.toLocaleTimeString('si-LK', {hour: '2-digit', minute:'2-digit'});
            
            const postEl = document.createElement('div');
            postEl.className = 'post-card';
            postEl.innerHTML = `
                <h3>${post.title}</h3>
                <p>${post.content}</p>
                <div class="post-date">${dateStr}</div>
                ${addBtn ? `<button class="btn outline" style="padding: 4px 8px; font-size: 0.8rem; margin-top: 10px; width: auto;" onclick="deletePost(${post.id})">මකන්න</button>` : ''}
            `;
            postsContainer.appendChild(postEl);
        });
    }

    if (addBtn) {
        addBtn.addEventListener('click', () => {
            const title = titleInput.value.trim();
            const content = contentInput.value.trim();

            if (!title || !content) {
                alert("කරුණාකර මාතෘකාව සහ සටහන ඇතුලත් කරන්න.");
                return;
            }

            const newPost = {
                id: Date.now(),
                title,
                content,
                date: new Date().toISOString()
            };

            posts.push(newPost);
            localStorage.setItem('student_posts', JSON.stringify(posts));
            
            titleInput.value = '';
            contentInput.value = '';
            
            renderPosts();
        });
    }

    // Expose delete to global scope
    window.deletePost = function(id) {
        if(confirm("මෙම නිවේදනය මැකීමට ඔබට අවශ්‍යද?")) {
            posts = posts.filter(p => p.id !== id);
            localStorage.setItem('student_posts', JSON.stringify(posts));
            renderPosts();
        }
    };

    renderPosts();
});
