<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8">
  <title>Gantt Component - README</title>
</head>
<body>
  <h1>Gantt Component</h1>

  <h2>Overview</h2>
  <p>
    This component is used to manage and display tasks in a Gantt chart format, supporting hierarchical task relationships, auto-incrementing task IDs, and descending task order.
  </p>

  <h2>Task ID Management</h2>
  <ul>
    <li>Each project has its own task ID counter starting from <strong>1</strong>.</li>
    <li>IDs are auto-incremented for every task added, whether it is a parent or a child task.</li>
    <li>Child tasks also follow the auto-incrementing ID sequence.</li>
  </ul>

  <h3>Example:</h3>
  <pre>
Project A:
  Task 1: "Design Phase" (Parent)
  Task 2: "UI Design" (Child of Task 1)
  Task 3: "UX Research" (Child of Task 1)
  Task 4: "Development" (Parent)
  </pre>

  <h2>Task Display Order</h2>
  <p>
    Tasks are shown in <strong>descending order</strong> based on their ID, regardless of their parent-child relationship.
  </p>

  <h3>Example Display Order:</h3>
  <ol>
    <li>Task 4: "Development"</li>
    <li>Task 3: "UX Research" (Child of Task 1)</li>
    <li>Task 2: "UI Design" (Child of Task 1)</li>
    <li>Task 1: "Design Phase"</li>
  </ol>

  <h2>Notes</h2>
  <ul>
    <li>Each task is uniquely identified within its project.</li>
    <li>The Gantt component automatically assigns task IDs sequentially.</li>
    <li>Child tasks do not reset the ID sequence.</li>
  </ul>
</body>
</html>
