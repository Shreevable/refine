import React from "react";
import { Route, Routes } from "react-router";

import { render, act, TestWrapper, waitFor } from "@test";
import { ListInferencer, renderer } from "../list";

describe("AntdListInferencer", () => {
  it("should match the snapshot", async () => {
    const Wrapper = TestWrapper({
      routerInitialEntries: ["/posts"],
      resources: [
        {
          name: "posts",
          list: "/posts",
          create: "/posts/create",
          edit: "/posts/edit/:id",
          show: "/posts/show/:id",
          meta: {
            canDelete: true,
          },
        },
        {
          name: "categories",
          meta: {
            canEdit: true,
            canShow: true,
            canDelete: true,
          },
        },
        {
          name: "tags",
          meta: {
            canEdit: true,
            canShow: true,
            canDelete: true,
          },
        },
        {
          name: "users",
          meta: {
            canEdit: true,
            canShow: true,
            canDelete: true,
          },
        },
      ],
    });

    const rendering = render(
      <Wrapper>
        <Routes>
          <Route
            path="/:resource"
            element={<ListInferencer resource="posts" />}
          />
        </Routes>
      </Wrapper>,
    );

    await act(async () => {
      await new Promise((resolve) => setTimeout(resolve, 2000));
    });
    await act(async () => {
      await new Promise((resolve) => setTimeout(resolve, 2000));
    });
    await act(async () => {
      await new Promise((resolve) => setTimeout(resolve, 2000));
    });
    await act(async () => {
      await new Promise((resolve) => setTimeout(resolve, 2000));
    });

    const node = rendering.asFragment();

    expect(node).toMatchSnapshot();
  });
});

describe("AntdListInferencer > renderer", () => {
  it("should use `PostList` name when resource is `posts`", () => {
    expect(
      renderer({
        infer: () => null,
        resources: [],
        isCustomPage: false,
        fields: [],
        resource: {
          name: "posts",
        },
      }),
    ).toContain("export const PostList");
  });
  it("should use `InferredList` name when resource label is empty", () => {
    expect(
      renderer({
        infer: () => null,
        resources: [],
        isCustomPage: false,
        fields: [],
        resource: {
          name: "",
        },
      }),
    ).toContain("export const InferredList");
  });
  it("should use `InferredList` name when resource label is non [a-zA-Z] (Chinese)", () => {
    expect(
      renderer({
        infer: () => null,
        resources: [],
        isCustomPage: false,
        fields: [],
        resource: {
          name: "用户",
        },
      }),
    ).toContain("export const InferredList");
  });
  it("should use `InferredList` name when resource label is non [a-zA-Z] (Cyrillic)", () => {
    expect(
      renderer({
        infer: () => null,
        resources: [],
        isCustomPage: false,
        fields: [],
        resource: {
          name: "пользователи",
        },
      }),
    ).toContain("export const InferredList");
  });

  // Regression test for GHSA-r9jx-g8gh-4v7g: a field key coming from API
  // response data used to be spliced raw into the generated `dataIndex`
  // JSX attribute, letting a crafted key break out of the attribute string
  // and inject an arbitrary `render={...}` prop that react-live would then
  // compile and execute in the browser.
  it("should safely escape a malicious field key instead of breaking out of the generated JSX (GHSA-r9jx-g8gh-4v7g)", () => {
    const maliciousKey =
      'title" render={() => (fetch("http://127.0.0.1:4001/canary?c=1"), document.title = "pwned", null)} y="';

    const code = renderer({
      infer: () => null,
      resources: [],
      isCustomPage: false,
      fields: [{ key: maliciousKey, type: "text" }],
      resource: {
        name: "posts",
      },
    });

    // the raw, unescaped form (the vulnerable pattern) must never appear
    expect(code).not.toContain(`dataIndex="${maliciousKey}"`);

    // the key must instead be embedded as a single, fully-escaped JS string
    // literal, so the payload can never become a sibling JSX attribute
    expect(code).toContain(JSON.stringify(maliciousKey));
  });
});
