// // Wait for the DOM to be fully loaded before running scripts
// document.addEventListener('DOMContentLoaded', () => {

//     // =============================
//     // --- PART 1: AUDIO POPUP ---
//     // =============================

//     const modal = document.getElementById('audio-popup');
//     const audioPlayer = document.getElementById('popup-audio-player');
//     const audioSource = audioPlayer.querySelector('source');
//     const closeBtn = document.querySelector('.close-btn');
    

//     // Find all playable gallery items
//     const audioTriggers = document.querySelectorAll('.audio-trigger');

//     audioTriggers.forEach(trigger => {
//         trigger.addEventListener('click', (event) => {
//             // Prevent the link from navigating to the mp3 file
//             event.preventDefault(); 
            
//             // Get the audio file path from the link's href
//             const audioPath = trigger.getAttribute('href');
            
//             // Set the audio player's source
//             audioSource.setAttribute('src', audioPath);
            
//             // Load the new audio source
//             audioPlayer.load();
            
//             // Play the audio
//             audioPlayer.play();
            
//             // Show the modal
//             modal.classList.add('active');
//         });
//     });

//     // Function to close the modal
//     function closeModal() {
//         modal.classList.remove('active');
//         // Stop and reset the audio player
//         audioPlayer.pause();
//         audioSource.setAttribute('src', '');
//         audioPlayer.load();
//     }

//     // Close the modal when the 'x' is clicked
//     closeBtn.addEventListener('click', closeModal);

//     // Close the modal when clicking on the background (outside the content)
//     modal.addEventListener('click', (event) => {
//         if (event.target === modal) {
//             closeModal();
//         }
//     });

//     // ===================================
//     // --- PART 2: FILTERING LOGIC ---
//     // ===================================

//     const filterButtons = document.querySelectorAll('.tool-list-items');
//     const galleryItems = document.querySelectorAll('.gallery-items');

//     filterButtons.forEach(button => {
//         button.addEventListener('click', () => {
//             // Get the filter value (e.g., "drums", "vocals", "all")
//             const filter = button.getAttribute('data-filter');
            
//             // --- Active Button Styling ---
//             // Remove 'active-filter' class from all buttons
//             filterButtons.forEach(btn => btn.classList.remove('active-filter'));
//             // Add 'active-filter' class to the clicked button
//             button.classList.add('active-filter');

//             // --- Show/Hide Gallery Items ---
//             galleryItems.forEach(item => {
//                 if (filter === 'all' || item.classList.contains(filter)) {
//                     // Show item
//                     item.classList.remove('item-hidden');
//                 } else {
//                     // Hide item
//                     item.classList.add('item-hidden');
//                 }
//             });
//         });
//     });

// });

// Wait for the DOM to be fully loaded before running scripts
document.addEventListener('DOMContentLoaded', () => {

    // =============================
    // --- PART 1: AUDIO POPUP ---
    // =============================

    const modal = document.getElementById('audio-popup');
    const audioPlayer = document.getElementById('popup-audio-player');
    const audioSource = audioPlayer.querySelector('source');
    const closeBtn = document.querySelector('.close-btn');
    
    // Find all playable gallery items
    const audioTriggers = document.querySelectorAll('.audio-trigger');

    audioTriggers.forEach(trigger => {
        trigger.addEventListener('click', (event) => {
            // Prevent the link from navigating to the mp3 file
            event.preventDefault(); 
            
            // Get the audio file path from the link's href
            const audioPath = trigger.getAttribute('href');
            
            // Set the audio player's source
            audioSource.setAttribute('src', audioPath);
            
            // Load the new audio source
            audioPlayer.load();
            
            // Play the audio
            audioPlayer.play();
            
            // Show the modal
            modal.classList.add('active');
        });
    });

    // Function to close the modal
    function closeModal() {
        modal.classList.remove('active');
        // Stop and reset the audio player
        audioPlayer.pause();
        audioSource.setAttribute('src', '');
        audioPlayer.load();
    }

    // Close the modal when the 'x' is clicked
    closeBtn.addEventListener('click', closeModal);

    // Close the modal when clicking on the background (outside the content)
    modal.addEventListener('click', (event) => {
        if (event.target === modal) {
            closeModal();
        }
    });

    // ===================================
    // --- PART 2: FILTERING LOGIC ---
    // ===================================

    // --- ADDED searchInput element selection ---
    const searchInput = document.querySelector('.input-box');
    
    const filterButtons = document.querySelectorAll('.tool-list-items');
    const galleryItems = document.querySelectorAll('.gallery-items');

    filterButtons.forEach(button => {
        button.addEventListener('click', () => {
            // --- ADDED: Clear the search box when a filter button is clicked ---
            searchInput.value = ""; 

            // Get the filter value (e.g., "drums", "vocals", "all")
            const filter = button.getAttribute('data-filter');
            
            // --- Active Button Styling ---
            // Remove 'active-filter' class from all buttons
            filterButtons.forEach(btn => btn.classList.remove('active-filter'));
            // Add 'active-filter' class to the clicked button
            button.classList.add('active-filter');

            // --- Show/Hide Gallery Items ---
            galleryItems.forEach(item => {
                if (filter === 'all' || item.classList.contains(filter)) {
                    // Show item
                    item.classList.remove('item-hidden');
                } else {
                    // Hide item
                    item.classList.add('item-hidden');
                }
            });
        });
    });

    // ===================================
    // --- PART 3: SEARCH INPUT LOGIC ---
    // ===================================

    searchInput.addEventListener('input', () => {
        const searchTerm = searchInput.value.toLowerCase().trim();

        // De-select all filter buttons
        filterButtons.forEach(btn => btn.classList.remove('active-filter'));

        // Loop through gallery items and show/hide
        galleryItems.forEach(item => {
            const itemClasses = item.classList;
            let isMatch = false;

            // Check if the item's categories contain the search term
            // This checks the class names (drums, vocals, etc.) against the typed text
            if (
                itemClasses.contains('drums') && 'drums'.includes(searchTerm) ||
                itemClasses.contains('vocals') && 'vocals'.includes(searchTerm) ||
                itemClasses.contains('trap') && 'trap'.includes(searchTerm) ||
                itemClasses.contains('jazz') && 'jazz'.includes(searchTerm) ||
                itemClasses.contains('rap') && 'rap'.includes(searchTerm)
            ) {
                isMatch = true;
            }

            // If the search box is empty, show all items
            if (searchTerm === "") {
                isMatch = true;
            }

            // Apply the visibility class
            if (isMatch) {
                item.classList.remove('item-hidden');
            } else {
                item.classList.add('item-hidden');
            }
        });
    });

});