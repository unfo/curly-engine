['basics', 'naming', 'groups', 'molecules', 'quiz', 'sandbox'].forEach(function (id) {
  if (!Chem.app.hasTab(id)) {
    Chem.app.registerTab({
      id: id,
      labelKey: 'tab.' + id,
      render: function (c) { c.textContent = 'Coming soon: ' + id; }
    });
  }
});
