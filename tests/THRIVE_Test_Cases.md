# THRIVE – Test Cases

This document contains basic manual test cases for the main modules of the THRIVE web application.

## 1. Dashboard

| Test Case ID | Test Scenario | Test Steps | Expected Result |
|---|---|---|---|
| TC-DASH-01 | Open the dashboard | Launch THRIVE in a browser. | The dashboard loads and displays the available sections and summary information. |
| TC-DASH-02 | Navigate between modules | Select Tasks, Goals, Habits, and Progress from the navigation menu. | The selected module opens correctly. |

## 2. Task Management

| Test Case ID | Test Scenario | Test Steps | Expected Result |
|---|---|---|---|
| TC-TASK-01 | Add a task | Open Tasks, enter valid task details, and save. | The task is added and appears in the task list. |
| TC-TASK-02 | View tasks | Open the Tasks module after adding a task. | The saved task is displayed. |
| TC-TASK-03 | Update task status | Change a task's completion status. | The updated status is displayed correctly. |
| TC-TASK-04 | Delete a task | Select a task and use the delete option. | The selected task is removed from the list. |

## 3. Goal Management

| Test Case ID | Test Scenario | Test Steps | Expected Result |
|---|---|---|---|
| TC-GOAL-01 | Add a goal | Open Goals, enter valid goal details, and save. | The goal is added and appears in the goals list. |
| TC-GOAL-02 | View goals | Open the Goals module. | Previously saved goals are displayed. |
| TC-GOAL-03 | Update goal progress | Change the progress of a goal, if the update option is available. | The updated progress is displayed correctly. |
| TC-GOAL-04 | Delete a goal | Select a goal and use the delete option. | The selected goal is removed from the list. |

## 4. Habit Tracking

| Test Case ID | Test Scenario | Test Steps | Expected Result |
|---|---|---|---|
| TC-HABIT-01 | Add a habit | Open Habits, enter valid habit details, and save. | The habit is added and appears in the habit list. |
| TC-HABIT-02 | View habits | Open the Habits module. | Saved habits are displayed. |
| TC-HABIT-03 | Record habit completion | Mark a habit as completed for the relevant day. | The completion status is updated. |
| TC-HABIT-04 | Delete a habit | Select a habit and use the delete option. | The selected habit is removed from the list. |

## 5. Progress Monitoring

| Test Case ID | Test Scenario | Test Steps | Expected Result |
|---|---|---|---|
| TC-PROG-01 | Open progress section | Navigate to Progress. | The progress section loads successfully. |
| TC-PROG-02 | View updated progress | Add or update tasks, goals, or habits, then open Progress. | The progress information reflects the available updated records. |

## 6. General Checks

| Test Case ID | Test Scenario | Test Steps | Expected Result |
|---|---|---|---|
| TC-GEN-01 | Check page navigation | Navigate through the available modules. | Navigation works without unexpected errors. |
| TC-GEN-02 | Check required fields | Try saving an item without entering required information. | The application prevents invalid submission or displays appropriate validation. |
| TC-GEN-03 | Check data persistence | Add an item, refresh the page, and revisit its module. | The saved item remains available if the application has successfully stored it. |

**Note:** These are proposed manual test cases. Execute each test on the final THRIVE build and update the results according to the actual observed behaviour before submitting the report.
