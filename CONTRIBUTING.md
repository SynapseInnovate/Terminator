# Contributing to Terminator

🎉 Thank you for your interest in contributing to Terminator! We welcome contributions from the community and are excited to see what you'll bring to this Kubernetes cluster management tool.

## 🚀 Quick Start

1. **Fork** the repository on GitHub
2. **Clone** your fork locally
3. **Create** a new branch for your feature/fix
4. **Make** your changes
5. **Test** your changes thoroughly
6. **Submit** a pull request

## 📋 Table of Contents

- [Ways to Contribute](#-ways-to-contribute)
- [Development Setup](#-development-setup)
- [Code Guidelines](#-code-guidelines)
- [Testing](#-testing)
- [Pull Request Process](#-pull-request-process)
- [Issue Guidelines](#-issue-guidelines)
- [Community Guidelines](#-community-guidelines)

## 🤝 Ways to Contribute

### 🐛 Bug Reports
- Use the bug report template
- Include detailed reproduction steps
- Provide environment information
- Attach logs and screenshots when relevant

### ✨ Feature Requests
- Use the feature request template
- Explain the use case and expected benefit
- Consider implementation complexity
- Discuss with maintainers before large features

### 📚 Documentation
- Improve existing documentation
- Add missing documentation
- Fix typos and grammar
- Create tutorials and examples

### 💻 Code Contributions
- Bug fixes
- New features
- Performance improvements
- Test coverage improvements
- Code refactoring

### 🧪 Testing
- Add test cases
- Improve test coverage
- Test on different platforms
- Performance testing

## 🛠️ Development Setup

### Prerequisites
- **Go 1.21+** for backend development
- **Node.js 18+** for frontend development
- **kubectl** configured with a test cluster
- **Docker** (optional, for containerized development)

### Backend Setup
```bash
cd backend
go mod tidy
go run main.go -mock  # Start with mock data
```

### Frontend Setup
```bash
cd web
npm install
npm start
```

### Full Stack Development
```bash
# Terminal 1 - Backend
cd backend && go run main.go -mock

# Terminal 2 - Frontend
cd web && npm start
```

## 📝 Code Guidelines

### Go Backend Standards
- Follow [Effective Go](https://golang.org/doc/effective_go.html) guidelines
- Use `gofmt` and `golint` for code formatting
- Write meaningful variable and function names
- Add comments for public functions and complex logic
- Handle errors appropriately
- Use structured logging

### React Frontend Standards
- Use TypeScript for all new code
- Follow React best practices and hooks patterns
- Use functional components over class components
- Implement proper error boundaries
- Follow the existing component structure
- Use Tailwind CSS for styling
- Ensure responsive design

### General Guidelines
- Write self-documenting code
- Keep functions small and focused
- Use meaningful commit messages
- Add tests for new functionality
- Update documentation when needed

## 🧪 Testing

### Backend Testing
```bash
cd backend
go test ./...
go test -v ./... # Verbose output
go test -cover ./... # With coverage
```

### Frontend Testing
```bash
cd web
npm test
npm run test:coverage
```

### Integration Testing
- Test with real Kubernetes clusters when possible
- Test edge cases and error conditions
- Verify UI responsiveness across devices
- Test performance with large datasets

## 🔄 Pull Request Process

### Before Submitting
1. **Sync** your fork with the latest main branch
2. **Test** your changes thoroughly
3. **Update** documentation if needed
4. **Add** tests for new functionality
5. **Ensure** all tests pass
6. **Check** code formatting and linting

### PR Requirements
- Clear, descriptive title
- Detailed description of changes
- Reference related issues
- Include screenshots for UI changes
- Ensure CI checks pass
- Request review from maintainers

### PR Template
```markdown
## Description
Brief description of changes

## Type of Change
- [ ] Bug fix
- [ ] New feature
- [ ] Breaking change
- [ ] Documentation update

## Testing
- [ ] Tests added/updated
- [ ] Manual testing completed
- [ ] All tests pass

## Screenshots (if applicable)
Add screenshots for UI changes

## Checklist
- [ ] Code follows project guidelines
- [ ] Self-review completed
- [ ] Documentation updated
- [ ] Tests added/updated
```

## 📝 Issue Guidelines

### Before Creating Issues
- Search existing issues to avoid duplicates
- Use appropriate issue templates
- Provide detailed information
- Include environment details
- Add relevant labels

### Issue Types
- **Bug Report**: Use for unexpected behavior
- **Feature Request**: Use for new functionality
- **Documentation**: Use for documentation improvements
- **Support**: Use for help and questions

## 🏷️ Labeling System

### Priority Labels
- `priority: critical` - Security issues, data loss
- `priority: high` - Important features, major bugs
- `priority: medium` - Standard features, minor bugs
- `priority: low` - Nice-to-have features

### Type Labels
- `type: bug` - Something isn't working
- `type: feature` - New functionality
- `type: enhancement` - Improvement to existing feature
- `type: documentation` - Documentation related
- `type: performance` - Performance improvements

### Status Labels
- `status: needs-triage` - Needs initial review
- `status: needs-info` - Waiting for more information
- `status: in-progress` - Currently being worked on
- `status: ready-for-review` - Ready for code review

## 🌟 Community Guidelines

### Code of Conduct
- Be respectful and inclusive
- Welcome newcomers and help them learn
- Focus on constructive feedback
- Respect different opinions and approaches
- Follow the project's code of conduct

### Communication
- Use clear, concise language
- Be patient with questions and feedback
- Provide helpful, actionable feedback
- Celebrate contributions and achievements

### Recognition
Contributors will be recognized in:
- Release notes for significant contributions
- README contributors section
- Project documentation
- Community discussions

## 🎯 Development Priorities

### Current Focus Areas
1. **Performance Optimization** - Improve dashboard response times
2. **Resource Detection** - Enhance orphaned resource identification
3. **Security Features** - Strengthen security scanning capabilities
4. **User Experience** - Improve UI/UX based on feedback
5. **Documentation** - Expand guides and examples

### Future Roadmap
- Multi-cluster support
- Advanced alerting system
- Custom resource type support
- Helm chart management
- Policy enforcement

## 📞 Getting Help

### Resources
- **Documentation**: Check the project wiki
- **Discussions**: Use GitHub Discussions for questions
- **Issues**: Search existing issues for solutions
- **Community**: Join our community channels

### Maintainer Contact
- Create an issue for bugs or features
- Use discussions for general questions
- Tag maintainers for urgent security issues

## 🏆 Recognition

We value all contributions and maintain a [Contributors](./CONTRIBUTORS.md) file to recognize everyone who has helped make Terminator better.

### Hall of Fame
Special recognition for:
- 🥇 Major feature contributors
- 🐛 Bug hunters who find critical issues
- 📚 Documentation heroes
- 🧪 Testing champions
- 🌟 Community leaders

---

**Thank you for contributing to Terminator!** 🚀

Your efforts help make Kubernetes cluster management more efficient and secure for everyone.
