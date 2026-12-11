# Diva Beauty Booking Boutique

PROJECT: DIVAÉ — PREMIUM BEAUTY & SALON WEBSITE



Build a complete, responsive, high-end luxury website for DivaÉ, a premium beauty parlour, makeup studio and salon business.



1. DESIGN & BRAND IDENTITY



Create a sophisticated, editorial luxury aesthetic inspired by premium international beauty brands.



Colour palette:



- Warm ivory and cream

- Champagne beige

- Muted blush pink

- Deep espresso brown

- Subtle brushed gold accents



Use elegant serif typography for headings and refined sans-serif typography for body text. Incorporate premium beauty photography, sophisticated layouts, generous whitespace, subtle animations, smooth transitions and refined hover effects.



The website must feel like a professionally designed luxury beauty brand, NOT a generic AI-generated salon template.



2. CUSTOMER-FACING WEBSITE



Homepage



- Premium hero section with striking beauty photography.

- Brand introduction and tagline.

- Explore Services and Book Appointment buttons.

- Featured services and exclusive packages.

- Bridal and makeup showcase.

- Customer testimonials.

- Instagram-inspired gallery.

- Premium footer with contact information.



Services & Pricing



Create detailed service categories with editable sample prices in INR.



Include:



- Haircuts and hairstyling.

- Hair spa, colouring and hair treatments.

- Basic and advanced facials.

- Cleanup, waxing and threading.

- Manicure and pedicure.

- Nail art and nail extensions.

- Party makeup.

- Engagement makeup.

- Bridal makeup.

- Pre-bridal treatments.

- Hair styling and draping.



Each service should display its name, description, price, duration and Book Now button.



Packages & Combo Offers



Create an attractive packages section featuring:



- Individual service combos.

- Multi-service beauty packages.

- Hair and skincare combos.

- Party makeup packages.

- Engagement packages.

- Premium bridal packages.

- Pre-bridal packages.



Display included services, original price, discounted price and total savings.



Allow customers to select packages and proceed directly to booking.



3. APPOINTMENT BOOKING SYSTEM



Build a fully interactive multi-step booking experience.



Step 1: Select one or multiple services or a combo package.



Step 2: Select a preferred salon professional.



Step 3: Choose appointment date from an interactive calendar.



Step 4: Select an available time slot.



Step 5: Enter customer details:



- Full name.

- Phone number.

- Email address.

- Optional booking notes.



Step 6: Display a complete booking summary:



- Selected services.

- Individual prices.

- Total service amount.

- Advance booking fee.

- Remaining balance.



Step 7: Proceed to a DEMO payment screen.



After successful demo payment, show a booking confirmation screen with a unique demo booking ID.



All booking steps, selections, calculations, validations and navigation must work.



4. PAYMENT INTERFACE



Build a realistic checkout interface prepared for future Razorpay integration.



- Configurable advance booking fee.

- Display advance amount and remaining balance.

- Payment method selection UI.

- Demo payment success and failure states.

- Clear booking confirmation.



IMPORTANT: This is a frontend-only demo. Do not implement real payment processing or claim that money has been collected.



5. SEPARATE ADMIN LOGIN



Create a completely separate admin authentication interface.



Routes:



- "/admin/login"

- "/admin/dashboard"



Requirements:



- Email and password login interface.

- No public admin registration or signup.

- Separate admin login from customer-facing navigation.

- Protected dashboard route.

- Unauthenticated users attempting to access the dashboard must be redirected to admin login.

- Include logout functionality.

- Use clearly labelled demo authentication for this frontend phase.



Do not represent frontend-only authentication as secure production authentication.



6. ADMIN DASHBOARD



Create a professional, functional dashboard with DivaÉ branding.



Include:



Dashboard Overview



- Total appointments.

- Upcoming appointments.

- Completed appointments.

- Cancelled appointments.

- Demo revenue statistics.



Service Management



- Add new services.

- Edit service descriptions.

- Update prices and durations.

- Delete services.

- Enable or disable services.



Package Management



- Create combo packages.

- Add or remove included services.

- Set original and discounted prices.

- Edit and delete packages.



Appointment Management



- View all appointments.

- Search and filter bookings.

- View customer details.

- Change appointment status.

- Cancel or reschedule appointments.



Staff Management



- Add and edit salon professionals.

- Manage staff availability.

- Assign professionals to services.



Schedule Management



- Configure salon opening hours.

- Manage available booking slots.

- Block unavailable dates and times.



Offers & Discounts



- Create promotional offers.

- Set discount percentages or fixed discounts.

- Manage offer validity.



All admin dashboard actions must work using persistent browser demo storage where appropriate, so refreshing the page does not erase changes.



7. ADDITIONAL PAGES



- About DivaÉ.

- Contact Us.

- Gallery.

- Bridal Makeup Showcase.

- Customer Testimonials.

- FAQ.

- Privacy Policy.

- Terms & Conditions.



Include working WhatsApp contact links, telephone links and social media links using editable placeholder business details.



8. TECHNICAL REQUIREMENTS



- React and TypeScript.

- Responsive desktop, tablet and mobile layouts.

- Reusable components.

- Clean, organised project structure.

- Centralised editable mock data for services, prices, packages and staff.

- Functional navigation and interactive elements.

- Proper form validation.

- Loading, empty, success and error states.

- Consistent design system.

- SEO-friendly structure.

- Optimised images and performance.

- Backend-ready architecture for future Supabase integration.



Keep customer-facing and admin interfaces logically separated.



9. STRICT DEVELOPMENT INSTRUCTIONS



- FRONTEND ONLY. No Supabase connection yet.

- No real Razorpay integration yet.

- No non-functional or decorative buttons.

- No dead links or incomplete sections.

- No fake payment confirmations.

- No public admin signup.

- No unnecessary complexity.

- Do not sacrifice design quality for excessive features.

- Use realistic sample data and clearly identify it as demo content.

- Ensure every customer booking interaction works.

- Ensure every admin management interaction works.



FINAL EXPECTATION



Deliver a complete, polished, premium beauty salon website that looks like a real established luxury brand.



The customer experience should be elegant, visually immersive and effortless.



The admin experience should be clean, organised and practical.



Prioritise exceptional visual quality, functional interactions and a seamless booking journey across all screen sizes.

This project was built with [Lovable](https://lovable.dev).

## Build with Lovable

Continue developing this project in the [Lovable editor](https://lovable.dev/projects/1cc5fe22-93de-4539-8bd8-abd6c8e6312a).

- **Ship faster**: describe what you want to build and Lovable handles the code.
- **Stay in sync**: every change made in Lovable is committed straight to this repository.
- **Full ownership**: this code is yours. Push to `main` on GitHub and your changes sync back into Lovable, ready for your next prompt.

## Development

Prefer working locally? You need Node.js and npm — [install with nvm](https://github.com/nvm-sh/nvm#installing-and-updating).

```sh
git clone <this-repository-url>
cd <repository-name>
npm i
npm run dev
```
