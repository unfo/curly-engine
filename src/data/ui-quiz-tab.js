(function (ui) {
  function A(key, en, fi) { ui[key] = { en: en, fi: fi }; }
  A('quiz.stats', 'Your stats', 'Tilastosi');
  A('quiz.topic', 'Topic', 'Aihe');
  A('quiz.rounds', 'Rounds played', 'Pelatut kierrokset');
  A('quiz.no_topics', 'Pick at least one topic.', 'Valitse vähintään yksi aihe.');
  A('quiz.round_over', 'Round complete', 'Kierros valmis');
  A('quiz.per_topic', 'By topic', 'Aiheittain');
  A('quiz.your_answer', 'Your answer', 'Sinun vastauksesi');
  A('quiz.multi_hint', 'Select all that apply, then press Check.', 'Valitse kaikki sopivat ja paina Tarkista.');
  A('quiz.keys_hint', 'Keys 1–4 select, Enter checks or continues.', 'Näppäimet 1–4 valitsevat, Enter tarkistaa tai jatkaa.');
  A('quiz.none', '–', '–');
})(Chem.data.ui);
