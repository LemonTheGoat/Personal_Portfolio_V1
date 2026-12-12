import assert from "node:assert/strict";
import { describe, test } from "node:test";
import {
	buildFallbackProject,
	buildProjectFromUrl,
	type GHRepo,
	parseRepoUrl,
} from "./lib/project.ts";

describe("parseRepoUrl", () => {
	test("parses canonical GitHub URLs", () => {
		assert.deepEqual(parseRepoUrl("https://github.com/owner/repo"), {
			owner: "owner",
			repo: "repo",
		});
	});

	test("parses branch tree GitHub URLs", () => {
		assert.deepEqual(
			parseRepoUrl(
				"https://github.com/Caeilanlightwood77/it109_emfv1/tree/emfv1-error404-fullcrud",
			),
			{
				owner: "Caeilanlightwood77",
				repo: "it109_emfv1",
				branch: "emfv1-error404-fullcrud",
			},
		);
	});

	test("strips .git suffix and trailing slash", () => {
		assert.deepEqual(parseRepoUrl("https://github.com/owner/repo.git"), {
			owner: "owner",
			repo: "repo",
		});
		assert.deepEqual(parseRepoUrl("https://github.com/owner/repo/"), {
			owner: "owner",
			repo: "repo",
		});
	});

	test("returns null for non-GitHub URLs", () => {
		assert.equal(parseRepoUrl("https://gitlab.com/owner/repo"), null);
		assert.equal(parseRepoUrl("not-a-url"), null);
		assert.equal(parseRepoUrl("https://github.com/only-owner"), null);
	});
});

describe("buildProjectFromUrl & buildFallbackProject", () => {
	const mockRepo: GHRepo = {
		full_name: "owner/repo",
		name: "repo",
		description: "A short description",
		html_url: "https://github.com/owner/repo",
		homepage: "https://example.com",
		stargazers_count: 1500,
		size: 2048,
		updated_at: "2024-01-15T10:00:00Z",
	};

	test("formats stars and preserves branch URL and custom description", () => {
		const url = "https://github.com/owner/repo/tree/feature-x";
		const project = buildProjectFromUrl(
			mockRepo,
			url,
			{ description: "Custom summary" },
			"feature-x",
		);
		assert.equal(project.stars, "★ 1.5k");
		assert.equal(project.url, url);
		assert.equal(project.branch, "feature-x");
		assert.equal(project.description, "Custom summary");
	});

	test("creates safe fallback project when GitHub API is unavailable", () => {
		const url =
			"https://github.com/Caeilanlightwood77/it109_emfv1/tree/emfv1-error404-fullcrud";
		const project = buildFallbackProject(
			"Caeilanlightwood77",
			"it109_emfv1",
			url,
			{ description: "Full CRUD build" },
			"emfv1-error404-fullcrud",
		);
		assert.equal(project.name, "it109_emfv1");
		assert.equal(project.branch, "emfv1-error404-fullcrud");
		assert.equal(project.description, "Full CRUD build");
		assert.equal(project.url, url);
	});
});
