---
hide:
  - navigation
  - toc
---

{% include 'includes/modals/popup.html' %}
{% include 'includes/modals/project_detail.html' %}
{% include 'includes/modals/vote_summary.html' %}
{% include 'includes/modals/admin_login.html' %}
{% include 'includes/nav/loading.html' %}
{% include 'includes/main/main.html' %}

{% block html %}
<script type="module" defer src="assets/js/main/router.js?v=dev"></script>
<html data-theme="light">
{% endblock %}
