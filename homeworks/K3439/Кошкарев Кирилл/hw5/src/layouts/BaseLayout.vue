<template>
  <div class="page">
    <a class="visually-hidden-focusable" href="#notes">К списку заметок</a>
    <header class="d-flex align-items-center justify-content-between">
      <RouterLink to="/">
        <img class="logo" src="/images/logo.webp" alt="Жилфонд — все заметки">
      </RouterLink>
      <nav class="d-flex" aria-label="Разделы дневника">
        <RouterLink to="/">Все заметки</RouterLink>
        <RouterLink to="/favorites">Избранное</RouterLink>
      </nav>
    </header>
    <main>
      <div class="headline">
        <h1>Дневник <em>просмотров</em></h1>
        <img src="/images/petersburg.webp" alt="">
      </div>
      <slot />
    </main>
  </div>
</template>
