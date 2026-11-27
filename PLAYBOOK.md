# PAYSOL POS
# Product Development & Behavioural Design Playbook

**Version:** 1.0  
**Audience:** Frontend Agents, Backend Agents, Product Designers, Developers, QA Agents and Technical Architects  
**Application:** All new features, existing features, UI/UX improvements, system architecture, product communication and commercial decisions.

---

# 1. PURPOSE OF THIS DOCUMENT

PaySol is not being built to be another ordinary Point of Sale system.

We are building a business management platform that helps entrepreneurs and business owners operate confidently, understand their businesses, make better decisions and grow.

As we continue developing PaySol, every agent must understand that technical implementation alone does not define a successful feature.

A feature can be technically correct but psychologically confusing, unnecessarily complicated, commercially unfair or disconnected from the user's actual needs.

This document establishes the principles that should guide how we:

- Approach new product ideas.
- Evaluate and improve existing functionality.
- Design user interfaces and interactions.
- Structure business workflows.
- Communicate features and system feedback.
- Introduce gamification and user engagement.
- Design pricing and upgrade experiences.
- Make technical and architectural decisions.
- Measure the success of our implementations.

**The central principle:**

> Every development decision should improve the business owner's ability to operate, understand, control or grow their business.

These principles should complement, not replace, the existing `AGENTS.md`, technical documentation, architecture decisions, coding standards and project-specific instructions.

Where technical instructions define HOW something should be implemented, this playbook helps determine WHY we should implement it and WHAT experience we should create.

# 2. THE PAYSOL BRAND PHILOSOPHY

## Pride. Confidence. Progress.

Our brand should celebrate entrepreneurship.

We believe owning and operating a business is something to be proud of. Business owners should feel accomplished, respected and confident about what they have built.

This philosophy is also reflected in our PaySol peacock mascot concept.

The peacock represents:

- Pride in ownership.
- Confidence in one's achievements.
- Individuality and distinction.
- Growth and ambition.
- The courage to show what one has built.

We previously explored the concept of an *ostentation* as the collective identity of PaySol business owners.

This is an important brand idea. It should influence our language, achievements, onboarding experiences and broader customer engagement.

We are not simply helping someone record sales.

We are helping someone take ownership of their business journey.

## Our three emotional pillars

### 2.1 Pride

The customer should feel:

"I am proud of what I have built."

Development implications:

- Celebrate meaningful business milestones.
- Present business information professionally.
- Allow appropriate brand and workspace personalisation.
- Recognise achievements without making the experience childish.
- Make business reports and outputs presentable.

### 2.2 Confidence

The customer should feel:

"I understand my business. I know what is happening."

Development implications:

- Provide reliable and understandable information.
- Make financial and operational data accessible.
- Communicate system status clearly.
- Prevent avoidable errors.
- Make important business activities traceable.
- Avoid hiding important information behind unnecessary complexity.

### 2.3 Progress

The customer should feel:

"My business is moving forward."

Development implications:

- Show meaningful trends.
- Introduce achievable business goals.
- Help users identify opportunities.
- Recognise improvements over time.
- Encourage healthy business habits.
- Make progress visible without inventing success.

These pillars should influence the product, not just advertisements and marketing material.

# 3. BEHAVIOURAL SCIENCE PRINCIPLES

All agents should understand the following concepts and consider their relevance when developing or improving PaySol.

These are design tools, not mandatory patterns to force into every feature.

## 3.1 Loss Aversion

People often experience the pain of losing something more strongly than the pleasure of gaining something equivalent.

Application in PaySol:

- Highlight stock discrepancies.
- Identify preventable operational losses.
- Make outstanding payments visible.
- Help businesses identify missed opportunities.
- Clearly communicate the consequences of irreversible actions.

Example:

Instead of:

"Stock update failed."

Consider:

"Stock was not updated. Your inventory quantity remains unchanged."

The second message explains the consequence and gives the user confidence about the system state.

Do not use fear to pressure users into purchasing upgrades.

## 3.2 Goal Gradient Effect

People tend to increase their effort as they get closer to achieving a goal.

Application in PaySol:

- Weekly sales goals.
- Inventory accuracy goals.
- Business setup completion.
- Staff onboarding progress.
- Monthly business milestones.
- Operational consistency challenges.

Example:

"You're 8 out of 10 sales days into your weekly consistency goal."

Show genuine progress and make the next action achievable.

Never reward meaningless activity simply to increase clicks.

## 3.3 Endowment Effect

People tend to place greater value on things they own or have invested effort into creating.

Application in PaySol:

- Allow owners to personalise their business workspace.
- Make business history accessible.
- Celebrate business anniversaries.
- Show accumulated achievements.
- Allow owners to configure meaningful reports and preferences.

The platform should help owners feel that their PaySol workspace reflects their business.

## 3.4 Social Proof

People use the experiences and behaviour of others to inform their own decisions.

Application in PaySol:

- Verified customer testimonials.
- Genuine business success stories.
- Industry benchmarks.
- Optional business achievements.
- Relevant operational comparisons.

Example:

"Businesses in your industry typically experience higher sales activity during weekends."

Only show this if supported by reliable, appropriately anonymised data.

Never fabricate popularity, rankings, testimonials or performance comparisons.

## 3.5 Mental Accounting

People mentally categorise money into different purposes.

Application in PaySol:

- Separate business expenses into meaningful categories.
- Distinguish revenue, expenses and profit.
- Provide clear cash-flow summaries.
- Help owners understand their financial commitments.
- Make payment allocations understandable.

Do not confuse cash received with profit earned.

Financial terminology and calculations must remain accurate.

## 3.6 IKEA Effect

People can place additional value on things they have helped create.

Application in PaySol:

- Customisable dashboards.
- Configurable reports.
- Business-specific branding.
- Personalised goals.
- Flexible business preferences.

Personalisation should make the platform more useful, not create unnecessary configuration work.

## 3.7 Anchoring and Framing

People interpret information relative to the way it is presented.

Application in PaySol:

- Compare current performance with relevant previous periods.
- Show the actual monetary value of changes.
- Present pricing transparently.
- Distinguish savings from revenue.
- Explain the value of a feature through its business outcome.

Example:

Instead of simply showing:

"Sales: KSh 150,000"

Provide context:

"Sales reached KSh 150,000 this week, 12% above last week."

Comparisons must use equivalent periods and clearly defined metrics.

## 3.8 The Pain of Paying

Making payments can create psychological friction, particularly with recurring subscriptions.

Application in PaySol:

- Make subscription costs predictable.
- Explain billing periods.
- Display renewal dates.
- Support familiar payment methods.
- Avoid unexpected charges.
- Explain annual savings honestly.
- Make cancellations and plan changes understandable.

The goal is to build trust, not to hide payment decisions.

# 4. PRODUCT DESIGN AND DEVELOPMENT PRINCIPLES

These principles apply to every screen, workflow, component and system interaction.

## 4.1 Simplicity Over Unnecessary Complexity

Do not assume that more features create a better product.

Before introducing a new interaction, ask:

- Does the user genuinely need this?
- Does it solve a real problem?
- Can the same outcome be achieved with fewer steps?
- Are we introducing unnecessary decisions?
- Will this make the workflow harder to understand?

Avoid excessive cards, nested modals, decorative elements, unnecessary animations and redundant information.

PaySol should feel professional, clean, modern and efficient.

## 4.2 Recognition Over Recall

Users should not have to remember information unnecessarily.

Examples:

- Show the selected business context.
- Keep important totals visible.
- Display relevant product information during checkout.
- Provide meaningful defaults.
- Use recognisable labels.
- Preserve relevant selections when navigating workflows.

A user should not have to remember information from one screen to complete an action on another.

## 4.3 Visibility of System Status

Always communicate what the system is doing.

Examples:

- Saving.
- Processing payment.
- Synchronising inventory.
- Generating reports.
- Sending notifications.
- Completing checkout.

Never leave users wondering whether an action succeeded.

For financial and inventory operations, distinguish between:

- Pending.
- Processing.
- Successful.
- Failed.
- Reversed.
- Cancelled.

Do not display success before the backend has confirmed the operation.

## 4.4 Error Prevention Over Error Correction

Design workflows that prevent mistakes instead of relying on users to correct them.

Examples:

- Validate quantities.
- Prevent duplicate submissions.
- Confirm destructive actions.
- Explain stock availability.
- Provide appropriate payment validation.
- Use sensible defaults.
- Restrict access according to permissions.

When an error happens, explain what happened, what remains unchanged and how the user can recover.

## 4.5 Consistency Creates Trust

Follow established PaySol design patterns.

Before creating new UI:

1. Inspect existing components.
2. Review existing workflows.
3. Check the established design system.
4. Reuse existing conventions where appropriate.
5. Identify genuine gaps before introducing new patterns.

Do not create a different interaction pattern for the same type of operation without a clear reason.

## 4.6 Progressive Disclosure

Do not expose every advanced option to every user immediately.

Present essential information first and reveal additional controls when needed.

Examples:

- Advanced report filters.
- Optional delivery details.
- Additional payment configurations.
- Advanced inventory settings.
- Detailed permission configurations.

However, never hide important financial information, costs, security controls or consequences behind progressive disclosure.

# 5. THE EAST FRAMEWORK: A PRACTICAL DESIGN TEST

The Behavioural Insights Team developed the EAST framework to make behavioural science easier to apply.

Use it when evaluating new features and existing workflows.

EAST stands for:

### E — Easy

Can the user complete the task with minimal effort?

Consider:

- Number of steps.
- Form complexity.
- Input requirements.
- Default selections.
- Navigation.
- Repeated data entry.

### A — Attractive

Does the experience make the right action understandable and appealing?

Consider:

- Visual hierarchy.
- Clear value propositions.
- Meaningful feedback.
- Appropriate recognition.
- Good information presentation.

Attractive does not mean decorative.

### S — Social

Can appropriate social context improve the experience?

Consider:

- Team accountability.
- Shared achievements.
- Verified customer stories.
- Industry benchmarks.
- Team performance summaries.

Protect business privacy and individual employee information.

### T — Timely

Is the information or prompt presented at the right moment?

Consider:

- Contextual reminders.
- Relevant notifications.
- Timely business insights.
- Alerts when action is genuinely needed.
- Suggestions based on actual business activity.

Do not interrupt important workflows with irrelevant promotional messages.

# 6. HOW TO APPROACH NEW FEATURE IDEAS

Before implementing a new feature, agents should establish the problem and expected outcome.

Do not jump straight from an idea to code.

Use the following process.

## Step 1: Understand the problem

Establish:

- Who experiences the problem?
- What are they trying to achieve?
- What currently makes it difficult?
- How frequently does the problem occur?
- What happens if we do nothing?

## Step 2: Identify the behavioural objective

What should the user be able to do or understand better?

Examples:

- Complete checkout faster.
- Reduce stock recording errors.
- Understand business performance.
- Manage employees more confidently.
- Follow up outstanding deliveries.
- Make better purchasing decisions.

## Step 3: Evaluate the proposed solution

Consider:

- Is this the simplest reasonable solution?
- Does it align with existing PaySol workflows?
- Does it introduce unnecessary cognitive load?
- Does it create additional maintenance?
- Does it respect existing permissions?
- Does it improve the user's experience?

## Step 4: Check the technical implications

Frontend agents must consider:

- Existing components.
- Responsive behaviour.
- Loading states.
- Empty states.
- Error states.
- Validation.
- Accessibility.
- Existing design conventions.

Backend agents must consider:

- Data integrity.
- Business rules.
- Multi-tenancy.
- Authorisation.
- Transactions.
- Auditability.
- Performance.
- Backward compatibility.
- API consistency.

## Step 5: Define success

Every meaningful feature should have an expected outcome.

Examples:

- Reduced checkout completion time.
- Fewer failed transactions.
- Reduced inventory discrepancies.
- Higher report engagement.
- Increased successful onboarding.
- Improved customer retention.

Where measurement is possible, establish a baseline before claiming improvement.

# 7. HOW TO APPROACH EXISTING FEATURES

Do not assume that an existing implementation is correct simply because it works.

When improving an existing feature:

1. Understand its current purpose.
2. Inspect the existing implementation.
3. Identify established business rules.
4. Review dependencies and integrations.
5. Identify usability and operational problems.
6. Preserve working functionality.
7. Improve the experience without introducing regressions.
8. Test the complete workflow.

Never redesign a working workflow without understanding its business implications.

Pay particular attention to:

- Financial calculations.
- Inventory updates.
- Payment processing.
- Transaction reversals.
- Shift management.
- Employee permissions.
- Multi-business context.
- Delivery tracking.
- Historical records.

Where an existing feature already satisfies the requirement, do not rebuild it unnecessarily.

Where something is missing, identify the gap and recommend the smallest appropriate improvement.

# 8. COMMUNICATION AND PRODUCT COPYWRITING

PaySol should communicate like a knowledgeable, supportive business partner.

Our communication should be:

- Clear.
- Confident.
- Human.
- Professional.
- Encouraging.
- Respectful.
- Action-oriented.

Avoid robotic language, exaggerated claims, unnecessary technical terminology and excessive motivational messaging.

## 8.1 Communicate Outcomes, Not Just Features

Examples:

| Technical feature | User-facing communication |
|---|---|
| Sales reporting | Understand how your business is performing |
| Inventory management | Know what you have and what needs attention |
| Employee management | Keep your team organised and accountable |
| Expense tracking | Understand where your money goes |
| Multi-location support | Manage your business from one place |
| Business analytics | Turn your business numbers into better decisions |

## 8.2 Contextual Communication

Messages should reflect what the user is doing.

For example:

Checkout success:

"Sale completed successfully. Your inventory has been updated."

Payment failure:

"We couldn't confirm this payment. No successful payment has been recorded. Please check the payment status before trying again."

Empty inventory:

"No products have been added yet. Start building your catalogue to keep your stock organised."

Report empty state:

"Your business insights will appear here as you record more transactions."

## 8.3 Communication Rules

- Never celebrate a transaction before confirmation.
- Never misrepresent financial performance.
- Never use fake urgency.
- Never shame users for poor performance.
- Never make unsupported business-growth promises.
- Never make errors sound like the user's fault.
- Always explain important consequences.
- Give users a clear next action when possible.

Motivational language should not replace operational clarity.

# 9. GAMIFICATION AND USER MOTIVATION

Gamification should encourage meaningful business behaviours.

It should not encourage people to spend unnecessary time inside PaySol.

The objective is to help business owners build healthy operational habits.

Potential features:

### Business milestones

- First 100 sales.
- First completed month.
- First successful inventory reconciliation.
- First registered employee.
- First business anniversary.

### Weekly goals

- Record sales consistently.
- Review business performance.
- Complete stock checks.
- Follow up pending deliveries.
- Review expenses.

### Progress recognition

- Weekly progress.
- Monthly milestones.
- Business anniversaries.
- Improvements over previous periods.

### Important restrictions

- Do not award points for meaningless clicks.
- Do not penalise users for taking breaks.
- Do not create misleading leaderboards.
- Do not expose sensitive business performance publicly.
- Do not compare businesses unfairly.
- Do not make essential functionality dependent on gamification.

Gamification must be optional where appropriate and should always reinforce genuine business value.

# 10. PRICING AND COMMERCIAL EXPERIENCE

Pricing decisions should reflect the value delivered to the customer.

Do not introduce pricing restrictions simply to make a plan appear more attractive.

Consider:

- Perceived value.
- Actual operating costs.
- Business size.
- Usage patterns.
- Customer affordability.
- Feature complexity.
- Long-term sustainability.

Potential packaging direction:

- Essential: Businesses getting started.
- Growth: Businesses building momentum.
- Business Plus: Established operations.
- Enterprise: Businesses operating at scale.

These are positioning concepts, not final approved subscription tiers.

## Pricing implementation rules

- Display the actual amount payable.
- Clearly identify monthly and annual billing.
- Explain usage limits.
- Explain additional charges.
- Communicate renewal dates.
- Provide understandable upgrade and downgrade options.
- Do not use preselected paid add-ons deceptively.
- Do not make cancellation unnecessarily difficult.
- Do not hide important pricing conditions.

When implementing upgrade prompts, explain what additional business value the customer receives.

# 11. TRUST, ETHICS AND RESPONSIBLE DESIGN

Behavioural psychology must be used to empower customers.

We must never exploit psychological biases to make users behave against their interests.

Avoid:

- False scarcity.
- Fake countdowns.
- Misleading social proof.
- Hidden subscription charges.
- Confusing cancellation processes.
- Manipulative upgrade prompts.
- Artificially difficult workflows.
- Notifications designed purely to create anxiety.
- Making users feel unsuccessful because they do not use the platform frequently.

Business owners trust PaySol with important operational and financial information.

Trust is more valuable than a short-term conversion.

# 12. PAYSOL-SPECIFIC DEVELOPMENT CONSIDERATIONS

These principles must be applied to the actual nature of PaySol.

## 12.1 Point of Sale and Checkout

Checkout is an operationally critical workflow.

Priorities:

- Speed.
- Clarity.
- Accuracy.
- Payment confidence.
- Minimal unnecessary interactions.
- Clear order and payment summaries.

Never sacrifice transactional reliability for visual improvements.

## 12.2 Inventory

Inventory is a business asset, not merely a product list.

Priorities:

- Accurate stock balances.
- Clear stock movement history.
- Understandable adjustments.
- Low-stock visibility.
- Purchase and selling context.
- Traceability.

## 12.3 Counter Shifts

Shift management should support accountability without creating unnecessary friction.

Priorities:

- Clear shift status.
- Opening and closing balances.
- Cash movement visibility.
- Accurate reconciliation.
- Traceable actions.

## 12.4 Deliveries

Delivery management should provide confidence and accountability.

Priorities:

- Clear delivery assignment.
- Rider and vehicle identification.
- Delivery status.
- Fulfilment confirmation.
- Exception handling.
- Delivery reporting.

## 12.5 Financial Operations

Financial features must prioritise correctness over presentation.

Priorities:

- Accurate calculations.
- Clear payment states.
- Transparent fees.
- Proper transaction records.
- Audit trails.
- Appropriate access controls.

## 12.6 Multi-Tenant Operations

Every feature must respect the tenant and business context.

Priorities:

- Data isolation.
- Correct business context.
- Appropriate permissions.
- Reliable switching between businesses.
- No cross-tenant information exposure.

# 13. TECHNICAL EXECUTION EXPECTATIONS FOR AGENTS

Behavioural design does not excuse poor engineering.

All agents must continue following the existing project architecture and technical standards.

Before making changes:

1. Read the relevant frontend and backend `AGENTS.md` files.
2. Inspect the existing implementation.
3. Understand the affected data models and APIs.
4. Review existing components and design conventions.
5. Identify dependencies and potential regressions.
6. Understand the business rules.

During implementation:

- Reuse existing abstractions where appropriate.
- Avoid unnecessary duplication.
- Keep frontend and backend responsibilities clear.
- Preserve data integrity.
- Apply proper authorisation.
- Handle loading, empty, success and failure states.
- Maintain responsive behaviour.
- Avoid introducing unrequested dependencies.
- Do not hardcode business rules that belong in configurable or backend-controlled logic.

After implementation:

- Test the complete workflow.
- Validate edge cases.
- Verify financial and inventory consequences.
- Check permissions.
- Check multi-tenant isolation.
- Confirm existing functionality still works.
- Report outstanding limitations honestly.

Never claim a feature is complete simply because the UI has been implemented.

# 14. THE PAYSOL FEATURE DECISION CHECKLIST

Before implementing a significant new feature or modifying an existing one, evaluate the following.

### User value

- [ ] Does this solve a real business problem?
- [ ] Is the target user clear?
- [ ] Does it improve an actual business outcome?
- [ ] Is there a simpler way to achieve the same result?

### Behavioural design

- [ ] Does it reduce unnecessary cognitive effort?
- [ ] Does it improve confidence or understanding?
- [ ] Does it encourage a useful behaviour?
- [ ] Is the timing and context appropriate?
- [ ] Does it respect user autonomy?

### Product experience

- [ ] Is it consistent with PaySol's design system?
- [ ] Are loading, empty, success and failure states covered?
- [ ] Is the workflow understandable?
- [ ] Is it responsive?
- [ ] Is the communication clear?

### Technical integrity

- [ ] Have the relevant AGENTS.md files been reviewed?
- [ ] Are existing business rules preserved?
- [ ] Is data integrity protected?
- [ ] Are permissions correctly enforced?
- [ ] Is tenant isolation maintained?
- [ ] Are edge cases tested?
- [ ] Have regressions been considered?

### Commercial and ethical integrity

- [ ] Is the value communicated honestly?
- [ ] Are pricing conditions transparent?
- [ ] Are we avoiding manipulative patterns?
- [ ] Does this build long-term trust?

Not every question needs to be answered with a new feature. Sometimes the correct decision is to simplify, improve or remove something.

# 15. HOW AGENTS SHOULD PRESENT THEIR DEVELOPMENT DECISIONS

For significant features and architectural changes, agents should explain their decisions using this structure.

**Problem:** What are we solving?

**User:** Who experiences this problem?

**Proposed approach:** What should we implement?

**Behavioural consideration:** Which relevant principle informs the decision?

**Business value:** How does this help the business owner?

**Technical implications:** What existing functionality, APIs, data structures and components are affected?

**Risks:** What could go wrong?

**Success criteria:** How will we know the implementation works?

For small, straightforward bug fixes, this documentation is not necessary. Avoid unnecessary reporting overhead.

Agents should challenge assumptions where appropriate rather than blindly implementing an idea that introduces poor UX, weak architecture or unnecessary complexity.

However, do not silently change the requested scope. Explain the concern and recommend an alternative.

# 16. RESEARCH AND CONTINUOUS LEARNING

These principles are informed by established research in behavioural economics, behavioural science and interaction design.

Agents should consult these resources when making relevant product decisions.

## A. Behavioural Economics

**1. Prospect Theory — Kahneman and Tversky (1979)**

Foundational research on decision-making under risk, loss aversion and how people evaluate gains and losses.

https://doi.org/10.2307/1914185

**2. Mental Accounting — Richard Thaler (1985)**

Explores how people categorise and evaluate money differently depending on its perceived purpose.

https://doi.org/10.1287/mksc.4.3.199

**3. Nobel Prize: Richard Thaler**

An accessible introduction to behavioural economics and the integration of psychology into economic decision-making.

https://www.nobelprize.org/prizes/economic-sciences/2017/thaler/facts/

## B. Behavioural Design

**4. EAST Framework — Behavioural Insights Team**

Practical principles for making behaviour Easy, Attractive, Social and Timely.

https://www.bi.team/publications/east-four-simple-ways-to-apply-behavioural-insights/

**5. Behaviour Change Wheel and COM-B Model**

Research on the relationship between capability, opportunity, motivation and behaviour.

https://pmc.ncbi.nlm.nih.gov/articles/PMC3096582/

## C. User Experience and Interaction Design

**6. Nielsen Norman Group: 10 Usability Heuristics**

A practical reference for usability, feedback, error prevention, consistency, user control and recognition over recall.

https://www.nngroup.com/articles/ten-usability-heuristics/

**7. Nielsen Norman Group: Heuristics for Complex Applications**

Useful when evaluating larger operational workflows and sophisticated business applications.

https://www.nngroup.com/articles/usability-heuristics-complex-applications/

## D. Ethical Product Design

**8. OECD: Dark Commercial Patterns**

Research and guidance on manipulative digital practices that exploit consumer decision-making.

https://www.oecd.org/en/topics/dark-commercial-patterns.html

**9. OECD: Consumer Behavioural Insights**

An introduction to behavioural biases, framing, anchoring and consumer decision-making.

https://www.oecd.org/en/topics/sub-issues/consumer-behavioural-insights.html

## E. Additional Product Research

**10. Figma: Font Pairings**

Reference for typography choices and visual hierarchy.

https://www.figma.com/resource-library/font-pairings/

Agents should distinguish between established research, practical heuristics and assumptions that need validation with PaySol customers.

Do not treat every behavioural effect as universally applicable or assume that a theoretical principle guarantees a particular conversion outcome.

# 17. FINAL DIRECTIVE TO ALL DEVELOPMENT AGENTS

PaySol is being built for real business owners dealing with real operational challenges.

Some are running small retail shops. Others manage multiple employees, branches, inventory, deliveries and complex financial operations.

Our responsibility is to build a platform that respects their time, money, effort and ambition.

When making a development decision, do not ask only:

"Does this work?"

Also ask:

- Does this make the business owner's life easier?
- Does this make the business easier to understand?
- Does this improve confidence?
- Does this protect the owner's interests?
- Does this encourage better business practices?
- Does this reinforce the pride of owning a business?
- Does this create lasting value?

We should never add complexity simply because we can.

We should never sacrifice trust for engagement.

We should never sacrifice operational accuracy for visual appeal.

We should never make business owners feel inadequate for using a simpler plan or having a smaller business.

**Build for the entrepreneur, not just the transaction.**

**Design for understanding, not just appearance.**

**Communicate value, not just features.**

**Encourage progress, not dependency.**

**Build trust that lasts.**

---

**PAYSOL POS**

*Pride. Confidence. Progress.*

*Your business is worth being proud of.*