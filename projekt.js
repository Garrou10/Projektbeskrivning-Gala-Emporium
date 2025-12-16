

const app = {
    apiUrl: 'http://localhost:3000',
    events: [],
    bookings: [],

    init: function() {
        console.log("Startar appen...");
        this.cacheDOM();
        this.bindEvents();
        this.loadData();
    },

    cacheDOM: function() {
        this.views = {
            home: document.getElementById('home-view'),
            club: document.getElementById('club-view'),
            admin: document.getElementById('admin-view')
        };
        this.containers = {
            allEvents: document.getElementById('all-events-container'),
            clubEvents: document.getElementById('club-events-container'),
            adminBookings: document.getElementById('admin-bookings-list')
        };
        this.forms = {
            addEvent: document.getElementById('add-event-form'),
            booking: document.getElementById('booking-form')
        };
        this.modal = document.getElementById('booking-modal');
        this.bookingMessage = document.getElementById('booking-message');
    },

    /**
     * SÄKER DATAHÄMTNING
     * Försöker hämta från servern. Om det misslyckas, använd testdata.
     */
    loadData: async function() {
        try {
            console.log("Försöker ansluta till json-server...");
            
            // 1. Försök hämta events
            const eventsRes = await fetch(`${this.apiUrl}/events`);
            if (!eventsRes.ok) throw new Error("Server svarade inte ok");
            this.events = await eventsRes.json();

            // 2. Försök hämta bokningar
            const bookingsRes = await fetch(`${this.apiUrl}/bookings`);
            if (!bookingsRes.ok) throw new Error("Server svarade inte ok");
            this.bookings = await bookingsRes.json();

            console.log("Ansluten till server! Data laddad.");

        } catch (error) {
            console.warn("Kunde inte nå servern. Visar RESERVDATA istället.", error);
            
            // RESERVDATA (Så sidan inte blir tom)
            this.events = [
                { id: "1", title: "Neon Pulse Premiere (Offline)", date: "2025-06-12", time: "22:00", club: "Neon Pulse", desc: "Reservdata: Servern verkar nere.", image: "https://images.unsplash.com/photo-1550751827-4bd374c3f58b?auto=format&fit=crop&q=80&w=600" },
                { id: "2", title: "Gala Opening (Offline)", date: "2025-06-10", time: "18:00", club: "Gala Main Stage", desc: "Starta json-server för att se riktig data.", image: "https://images.unsplash.com/photo-1492684223066-81342ee5ff30?auto=format&fit=crop&q=80&w=600" }
            ];
            this.bookings = [];
            
            
            
        } finally {
            
            this.render();
        }
    },

    navigate: function(viewName) {
        Object.values(this.views).forEach(section => section.classList.remove('active'));
        if (this.views[viewName]) this.views[viewName].classList.add('active');
        window.scrollTo(0, 0);
    },

    bindEvents: function() {
        if(this.forms.addEvent) {
            this.forms.addEvent.addEventListener('submit', (e) => {
                e.preventDefault();
                this.handleAddEvent();
            });
        }

        if(this.forms.booking) {
            this.forms.booking.addEventListener('submit', (e) => {
                e.preventDefault();
                this.handleBookingSubmit();
            });
        }
    },

    render: function() {
        this.renderHome();
        this.renderClub();
        this.renderAdminList();
    },

    renderHome: function() {
        if(!this.containers.allEvents) return;
        this.containers.allEvents.innerHTML = '';
        
        this.events.forEach(event => {
            const html = `
                <article class="event-card">
                    <img src="${event.image || 'https://via.placeholder.com/400'}" alt="${event.title}">
                    <div class="card-content">
                        <span class="club-tag">${event.club}</span>
                        <h4>${event.title}</h4>
                        <p>${event.desc}</p>
                        <div class="card-footer">
                            <small>${event.date} kl ${event.time}</small>
                            <button onclick="app.openModal('${event.id}')" class="btn-book">Boka</button>
                        </div>
                    </div>
                </article>
            `;
            this.containers.allEvents.innerHTML += html;
        });
    },

    renderClub: function() {
        if(!this.containers.clubEvents) return;
        const clubEvents = this.events.filter(e => e.club === 'Neon Pulse');
        this.containers.clubEvents.innerHTML = '';

        if (clubEvents.length === 0) {
            this.containers.clubEvents.innerHTML = '<p>Inga sändningar inplanerade...</p>';
            return;
        }

        clubEvents.forEach(event => {
            this.containers.clubEvents.innerHTML += `
                <div class="neon-event-item">
                    <div class="neon-date"><span>${event.date}</span><span>${event.time}</span></div>
                    <div class="neon-info"><h4>${event.title}</h4><p>${event.desc}</p></div>
                    <button onclick="app.openModal('${event.id}')" class="btn-neon">INITIATE >></button>
                </div>
            `;
        });
    },

    renderAdminList: function() {
        if(!this.containers.adminBookings) return;
        this.containers.adminBookings.innerHTML = '';
        
        if (this.bookings.length === 0) {
            this.containers.adminBookings.innerHTML = '<li>Inga bokningar än.</li>';
            return;
        }
        
        this.bookings.forEach(booking => {
            const event = this.events.find(e => e.id == booking.eventId);
            const eventName = event ? event.title : 'Okänt event';
            
            this.containers.adminBookings.innerHTML += `
                <li>
                    <strong>${booking.name}</strong> - ${booking.tickets}st till 
                    <em>${eventName}</em>
                </li>`;
        });
    },

    handleAddEvent: async function() {
        const newEvent = {
            id: Date.now().toString(),
            title: document.getElementById('event-title').value,
            date: document.getElementById('event-date').value,
            time: document.getElementById('event-time').value,
            club: document.getElementById('event-club').value,
            desc: document.getElementById('event-desc').value,
            image: document.getElementById('event-image').value
        };

        try {
            await fetch(`${this.apiUrl}/events`, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify(newEvent)
            });
            await this.loadData();
            this.forms.addEvent.reset();
            alert('Sparat!');
            this.navigate('home');
        } catch (error) {
            alert("Kunde inte spara (Server nere?)");
        }
    },

    openModal: function(eventId) {
        const event = this.events.find(e => e.id == eventId); 
        if(!event) return;

        const modalTitle = document.getElementById('modal-event-name');
        if(modalTitle) modalTitle.innerText = `Bokar för: ${event.title}`;
        
        document.getElementById('booking-event-id').value = eventId;
        
        this.modal.classList.add('open');
        this.bookingMessage.classList.add('hidden');
        if(this.forms.booking) this.forms.booking.style.display = 'block';
    },

    closeModal: function() {
        this.modal.classList.remove('open');
        if(this.forms.booking) this.forms.booking.reset();
    },

    handleBookingSubmit: async function() {
        const newBooking = {
            id: Date.now().toString(),
            eventId: document.getElementById('booking-event-id').value,
            name: document.getElementById('booker-name').value,
            email: document.getElementById('booker-email').value,
            tickets: document.getElementById('ticket-count').value,
            bookingRef: 'GE-' + Math.random().toString(36).substr(2, 4).toUpperCase()
        };

        try {
            await fetch(`${this.apiUrl}/bookings`, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify(newBooking)
            });
            await this.loadData(); 

            this.forms.booking.style.display = 'none';
            this.bookingMessage.classList.remove('hidden');
            this.bookingMessage.innerHTML = `<h4>Tack!</h4><p>Ref: ${newBooking.bookingRef}</p><button onclick="app.closeModal()" class="btn-primary" style="margin-top:10px">Stäng</button>`;

        } catch (error) {
            alert("Kunde inte boka (Server nere?)");
        }
    }
};

document.addEventListener('DOMContentLoaded', () => {
    app.init();
});





