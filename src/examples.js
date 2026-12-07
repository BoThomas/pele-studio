export const examples = {
  'Flowchart': `%% Content publishing workflow
flowchart TD
    A([New draft]) --> B[Review content]
    B --> C{Approved?}

    %% Review paths
    C -->|Yes| D(Publish)
    C -->|No| E[Revise draft]
    E --> B`,
  'Sequence diagram': `%% Document review
sequenceDiagram
    actor Author
    participant Editor
    Author->>Editor: Send draft
    Editor-->>Author: Request edits
    Author->>Editor: Submit revision
    Editor-->>Author: Approve for publication`,
  'State diagram': `%% Editorial states
stateDiagram-v2
    [*] --> Draft
    Draft --> Review: Submit
    Review --> Draft: Revise
    Review --> Published: Approve
    Published --> [*]`,
  'Entity relationship': `%% Publishing data model
erDiagram
    AUTHOR ||--o{ ARTICLE : writes
    ARTICLE ||--o{ REVISION : has
    AUTHOR {
        int id PK
        string name
    }
    ARTICLE {
        int id PK
        string title
    }
    REVISION {
        int id PK
        int version
    }`
}
